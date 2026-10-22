import { createPluginApi, type ConnectionError } from "../../core";
import { buildProcessTree, type ProcessWithForms, type TreeRef, type TreeRequests } from "./buildProcessTree";
import type { ProcessTree } from "./processTree";
import { sortNewestFirst } from "./processes";
import type { Form, Process } from "./types";

/** The URL of an endpoint of the backend's ProcessTracker: its parameters go URL-encoded into `?param=`. */
const withParam = (endpoint: string, param: string) => `${endpoint}?param=${encodeURIComponent(param)}`;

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
				async function get<Answer>(endpoint: string, param: string): Promise<Answer> {
					const result = await baseQuery({ url: withParam(endpoint, param) });
					if (result.error) throw new RequestFailed(result.error);
					return result.data as Answer;
				}
				const template = (value: boolean) => `template=${value}`;
				const requests: TreeRequests = {
					process: (isTemplate, pid) => get<ProcessWithForms>("getProcessById", `${template(isTemplate)}&pid=${pid}&includeInactives=false`),
					form: (isTemplate, pid, formId) => get<Form>("getFormById", `${template(isTemplate)}&pid=${pid}&fid=${formId}&includeInactives=false`),
					entry: async (pid, formId, parentFormValueId, formValueId) =>
						(await get<Form[]>("getRecursiveFormById", `template=false&pid=${pid}&fid=${formId}&pfvid=${parentFormValueId}&cfvid=${formValueId}&includeInactives=false`))[0],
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
	}),
	{ tagTypes: ["ProcessList", "TemplateList", "ProcessTree"] },
);

export const { useGetProcessesQuery, useGetTemplatesQuery, useGetProcessTreeQuery } = processManagerApi;
