import { createPluginApi, type ConnectionError } from "../../core";
import { buildProcessTree, type ProcessWithForms, type TreeRef, type TreeRequests } from "./buildProcessTree";
import type { EntryRequest, FormRequest } from "./nodeFormRequest";
import type { ProcessTree } from "./processTree";
import { sortNewestFirst } from "./processes";
import type { Form, Process } from "./types";

/** The URL of an endpoint of the backend's ProcessTracker: its parameters go URL-encoded into `?param=`. */
const withParam = (endpoint: string, param: string) => `${endpoint}?param=${encodeURIComponent(param)}`;

type FormArgs = Omit<FormRequest, "kind">;
type EntryArgs = Omit<EntryRequest, "kind">;

/** `getFormById`: a main form with its fields. */
const formUrl = ({ template, pid, formId }: FormArgs) => withParam("getFormById", `template=${template}&pid=${pid}&fid=${formId}&includeInactives=false`);
/** `getRecursiveFormById`: an entry of a subform field with its fields, as a list. */
const entryUrl = ({ pid, formId, parentFormValueId, formValueId }: EntryArgs) =>
	withParam("getRecursiveFormById", `template=false&pid=${pid}&fid=${formId}&pfvid=${parentFormValueId}&cfvid=${formValueId}&includeInactives=false`);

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
	}),
	{ tagTypes: ["ProcessList", "TemplateList", "ProcessTree", "Form"] },
);

export const { useGetProcessesQuery, useGetTemplatesQuery, useGetProcessTreeQuery, useGetFormQuery, useGetEntryQuery } = processManagerApi;
