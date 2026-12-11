import { createPluginApi } from "../../core";
import type { EntryRequest, FormRequest } from "./form/nodeFormRequest";
import { activeTree, type ProcessTree, type TreeRef } from "./tree/processTree";
import { skeletonOfTemplate, templateFormsOf, type TemplateTreeAnswer } from "./tree/templateTree";
import { sortNewestFirst } from "./tree/processes";
import { buildSaveRequest, type SaveRequestInput } from "./form/saveRequest";
import type { OverviewRow } from "./overview/overviewColumns";
import { overviewRowOf, type BackendOverviewRow } from "./overview/overviewRows";
import { flattenValues } from "./form/uniqueValues";
import type { Form, Process } from "./types";

/** What the backend answered to saving a form: nothing (saved), or a message why it did not accept the form. */
export type PersistResult = { status: "saved" } | { status: "rejected"; message?: string; details?: string };

/** What `setProcessValueActiveState` is asked: the process and the state it should get. */
export interface ActiveStateArgs {
	process_value_id: string;
	active: boolean;
}

/** What it answers: the process that was actually changed and its state. */
export type ActiveStateResult = ActiveStateArgs;

/** The URL of an endpoint of the backend's ProcessTracker: its parameters go URL-encoded into `?param=`. */
const withParam = (endpoint: string, param: string) => `${endpoint}?param=${encodeURIComponent(param)}`;

type FormArgs = Omit<FormRequest, "kind">;
type EntryArgs = Omit<EntryRequest, "kind">;

/** `getFormById`: a main form with its fields. */
const formUrl = ({ template, pid, formId }: FormArgs) => withParam("getFormById", `template=${template}&pid=${pid}&fid=${formId}&includeInactives=false`);
/** `getTreeByProcessValueId`: the whole tree of a saved process in one call; unlike the other endpoints it takes `pid` as a plain query parameter, not in `param`. */
const treeUrl = (processValueId: string) => `getTreeByProcessValueId?pid=${encodeURIComponent(processValueId)}`;
/** `getTreeByProcessId`: a template with all its forms and fields in one call; takes `pid` as a plain query parameter too. */
const templateTreeUrl = (processId: string) => `getTreeByProcessId?pid=${encodeURIComponent(processId)}`;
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
		 * The skeleton of a saved process (`getTreeByProcessValueId`) or of a
		 * template, also for a new process (`getTreeByProcessId`): one call each.
		 */
		getProcessTree: build.query<ProcessTree, TreeRef>({
			queryFn: async (ref, _api, _extraOptions, baseQuery) => {
				const result = await baseQuery({ url: ref.template ? templateTreeUrl(ref.pid) : treeUrl(ref.pid) });
				if (result.error) return { error: result.error };
				return { data: ref.template ? skeletonOfTemplate(result.data as TemplateTreeAnswer) : activeTree(result.data as ProcessTree) };
			},
			providesTags: (_result, _error, ref) => [{ type: "ProcessTree", id: ref.pid }],
		}),
		/** A main form with its fields: with its values from a saved process, or empty from the template. */
		getForm: build.query<Form, FormArgs>({
			query: (args) => ({ url: formUrl(args) }),
			providesTags: (result, _error, { pid, formId }) => [
				{ type: "Form", id: `${pid}/${formId}` },
				// An entry below this form (a main form's or an entry's) names it by its form_value_id when it is saved.
				...(result?.form_value_id ? [{ type: "Form" as const, id: result.form_value_id }] : []),
			],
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
			query: (processId) => ({ url: templateTreeUrl(processId) }),
			transformResponse: (answer: TemplateTreeAnswer) => templateFormsOf(answer),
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
				// A new entry changes the count of the field in the form above it, so that form loads anew too.
				const parentTag = node.provisional && node.parent_form_value_id ? [{ type: "Form" as const, id: node.parent_form_value_id }] : [];
				return [{ type: "ProcessList" }, { type: "ProcessTree", id: processValueId }, ...(formTag ? [{ type: "Form" as const, id: formTag }] : []), ...parentTag];
			},
		}),
		/**
		 * Makes a saved process inactive or active again (`setProcessValueActiveState`).
		 * Inactivating changes exactly the asked process. Activating takes the newest
		 * inactive process of the same patient and template, which need not be the
		 * asked one: the answer names the one that was activated. After it the
		 * processes of the patient and the trees (and forms) of both ids load anew.
		 */
		setProcessValueActiveState: build.mutation<ActiveStateResult, ActiveStateArgs>({
			query: (body) => ({ url: "setProcessValueActiveState", method: "POST", body }),
			invalidatesTags: (result, _error, { process_value_id }) =>
				result ? [{ type: "ProcessList" }, { type: "ProcessTree", id: process_value_id }, { type: "ProcessTree", id: result.process_value_id }, { type: "Form" }] : [],
		}),
	}),
	{ tagTypes: ["ProcessList", "TemplateList", "ProcessTree", "Form"] },
);

export const { useGetProcessesQuery, useGetTemplatesQuery, useGetProcessTreeQuery, useGetFormQuery, useGetEntryQuery, useLazyGetFieldExtensionQuery, usePersistFormMutation, useGetTemplateFormsQuery, useSetProcessValueActiveStateMutation, useLazyGetOverviewRowsQuery, useLazyGetOverviewCountQuery } = processManagerApi;
