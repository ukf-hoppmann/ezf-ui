import { createPluginApi, type ConnectionError } from "../../core";
import { buildProcessTree, type ProcessWithForms, type TreeRef, type TreeRequests } from "./buildProcessTree";
import type { EntryRequest, FormRequest } from "./nodeFormRequest";
import type { ProcessTree } from "./processTree";
import { sortNewestFirst } from "./processes";
import { buildSaveRequest, type SaveRequestInput } from "./saveRequest";
import type { OverviewRow } from "./overviewColumns";
import { overviewRowOf, type BackendOverviewRow } from "./overviewRows";
import { flattenValues } from "./uniqueValues";
import type { Form, Process } from "./types";

/** What the backend answered to saving a form: nothing (saved), or a message why it did not accept the form. */
export type PersistResult = { status: "saved" } | { status: "rejected"; message?: string; details?: string };

/** The URL of an endpoint of the backend's ProcessTracker: its parameters go URL-encoded into `?param=`. */
const withParam = (endpoint: string, param: string) => `${endpoint}?param=${encodeURIComponent(param)}`;

type FormArgs = Omit<FormRequest, "kind">;
type EntryArgs = Omit<EntryRequest, "kind">;

/** `getFormById`: a main form with its fields. */
const formUrl = ({ template, pid, formId }: FormArgs) => withParam("getFormById", `template=${template}&pid=${pid}&fid=${formId}&includeInactives=false`);
/** `getRecursiveFormById`: an entry of a subform field with its fields, as a list. */
const entryUrl = ({ pid, formId, parentFormValueId, formValueId }: EntryArgs) =>
	withParam("getRecursiveFormById", `template=false&pid=${pid}&fid=${formId}&pfvid=${parentFormValueId}&cfvid=${formValueId}&includeInactives=false`);

/** What `getFieldExtension` asks for: the unique values of a field of a form; `formValueId` is missing while the form is not saved yet. */
export interface FieldExtensionArgs {
	fieldId: string;
	formId: string;
	formValueId?: string;
}

/** `getFieldExtension`: the values already given to a unique field. */
const fieldExtensionUrl = ({ fieldId, formId, formValueId }: FieldExtensionArgs) =>
	withParam("getFieldExtension", `fieldId=${fieldId}&formId=${formId}&optionNames=unique_fieldvalue${formValueId === undefined ? "" : `&formValueId=${formValueId}`}`);

/** A failed request inside the assembly of the tree; carries the error of the connection out of it. */
class RequestFailed extends Error {
	constructor(readonly error: ConnectionError) {
		super("request of the process tree failed");
	}
}

/**
 * The plugin's own API with its own cache, key `process-manager.api`. For now
 * on the existing endpoints of the backend (spec STORY-013, section API).
 */
export const processManagerApi = createPluginApi(
	"process-manager",
	(build) => ({
		/** The saved processes of the patient with this id (not the PIZ), the newest first. */
		getProcesses: build.query<Process[], string>({
			query: (patientId) => ({ url: withParam("getProcessListById", `template=false&pid=${patientId}`) }),
			transformResponse: (processes: Process[]) => sortNewestFirst(processes),
			providesTags: (_result, _error, patientId) => [{ type: "ProcessList", id: patientId }],
		}),
		/** The templates a new process can be made from. */
		getTemplates: build.query<Process[], void>({
			query: () => ({ url: withParam("getProcessListById", "template=true") }),
			providesTags: [{ type: "TemplateList" }],
		}),
		/**
		 * The skeleton of a template or a saved process. For now assembled from
		 * `getProcessById`, `getFormById`, and `getRecursiveFormById`
		 * (`buildProcessTree`); a later backend endpoint replaces only this inside.
		 */
		getProcessTree: build.query<ProcessTree, TreeRef>({
			queryFn: async (ref, _api, _extraOptions, baseQuery) => {
				async function get<Answer>(url: string): Promise<Answer> {
					const result = await baseQuery({ url });
					if (result.error) throw new RequestFailed(result.error);
					return result.data as Answer;
				}
				const requests: TreeRequests = {
					process: (template, pid) => get<ProcessWithForms>(withParam("getProcessById", `template=${template}&pid=${pid}&includeInactives=false`)),
					form: (template, pid, formId) => get<Form>(formUrl({ template, pid, formId })),
					entry: async (pid, formId, parentFormValueId, formValueId) => (await get<Form[]>(entryUrl({ pid, formId, parentFormValueId, formValueId })))[0],
				};
				try {
					return { data: await buildProcessTree(ref, requests) };
				} catch (failure) {
					if (failure instanceof RequestFailed) return { error: failure.error };
					throw failure;
				}
			},
			providesTags: (_result, _error, ref) => [{ type: "ProcessTree", id: ref.pid }],
		}),
		/** A main form with its fields: with its values from a saved process, or empty from the template. */
		getForm: build.query<Form, FormArgs>({
			query: (args) => ({ url: formUrl(args) }),
			providesTags: (_result, _error, { pid, formId }) => [{ type: "Form", id: `${pid}/${formId}` }],
		}),
		/** An entry of a subform field with its fields; `null` when the backend delivers none. */
		getEntry: build.query<Form | null, EntryArgs>({
			query: (args) => ({ url: entryUrl(args) }),
			transformResponse: (forms: Form[]) => forms[0] ?? null,
			providesTags: (_result, _error, { formValueId }) => [{ type: "Form", id: formValueId }],
		}),
		/** One page of the overview of a process: the patients that have it, with the values of its fields. `query` is the rows part of the table adapter (`table=patients&pid=…&filter=…`). */
		getOverviewRows: build.query<OverviewRow[], string>({
			query: (query) => ({ url: `getViewByProcessId?query=${encodeURIComponent(query)}` }),
			transformResponse: (rows: BackendOverviewRow[]) => rows.map(overviewRowOf),
		}),
		/** The number of all rows of the overview that match the filter; `query` is the count part of the table adapter. */
		getOverviewCount: build.query<number, string>({
			query: (query) => ({ url: `getViewByProcessIdRowCount?query=${encodeURIComponent(query)}` }),
		}),
		/**
		 * The active main forms of a template with their fields, by position: what the
		 * columns of the overview are built from. Subform entries are not loaded.
		 */
		getTemplateForms: build.query<Form[], string>({
			queryFn: async (processId, _api, _extraOptions, baseQuery) => {
				const process = await baseQuery({ url: withParam("getProcessById", `template=true&pid=${processId}&includeInactives=false`) });
				if (process.error) return { error: process.error };
				const mains = ((process.data as ProcessWithForms).forms ?? []).filter((form) => form.active !== false).sort((a, b) => a.form_position - b.form_position);
				const loaded = await Promise.all(mains.map((meta) => baseQuery({ url: formUrl({ template: true, pid: processId, formId: meta.form_id }) })));
				const failed = loaded.find((result) => result.error);
				if (failed?.error) return { error: failed.error };
				return { data: loaded.map((result, index) => ({ ...mains[index]!, ...(result.data as Form), form_id: mains[index]!.form_id, form_position: mains[index]!.form_position })) };
			},
		}),
		/**
		 * The values already given to a unique field, as one flat list. Nothing is
		 * kept once nobody uses them, so values from before a save are never reused.
		 */
		getFieldExtension: build.query<unknown[], FieldExtensionArgs>({
			query: (args) => ({ url: fieldExtensionUrl(args) }),
			transformResponse: (response: { unique_field_values?: unknown } | null) => flattenValues(response?.unique_field_values),
			keepUnusedDataFor: 0,
		}),
		/**
		 * Saves the form of a node (`buildSaveRequest`). An empty answer means
		 * saved; an answer with a body is the backend's message why it did not
		 * accept the form. After a save the form, the tree of the process, and the
		 * processes of the patient are loaded anew (the process list shows
		 * `changed_at` and a new process).
		 */
		persistForm: build.mutation<PersistResult, SaveRequestInput>({
			query: (input) => {
				const { url, body } = buildSaveRequest(input);
				return { url, method: "POST", body };
			},
			transformResponse: (response: { userMessage?: string; detailedMessage?: string } | null): PersistResult =>
				response ? { status: "rejected", message: response.userMessage, details: response.detailedMessage } : { status: "saved" },
			invalidatesTags: (result, _error, { node, form, processValueId }) => {
				if (result?.status !== "saved") return [];
				const formTag = node.parent_form_value_id !== undefined ? node.form_value_id : `${processValueId}/${form.form_id}`;
				return [{ type: "ProcessList" }, { type: "ProcessTree", id: processValueId }, ...(formTag ? [{ type: "Form" as const, id: formTag }] : [])];
			},
		}),
	}),
	{ tagTypes: ["ProcessList", "TemplateList", "ProcessTree", "Form"] },
);

export const { useGetProcessesQuery, useGetTemplatesQuery, useGetProcessTreeQuery, useGetFormQuery, useGetEntryQuery, useLazyGetFieldExtensionQuery, usePersistFormMutation, useGetTemplateFormsQuery, useLazyGetOverviewRowsQuery, useLazyGetOverviewCountQuery } = processManagerApi;
