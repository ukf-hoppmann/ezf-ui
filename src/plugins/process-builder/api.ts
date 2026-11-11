import { createPluginApi, type ConnectionError } from "../../core";
import type { Template } from "./model/types";
import { templateFromBackend, type BackendForm, type BackendProcess, type TemplateRequest } from "./model/wire";

/** What the backend answered to saving a template: nothing (saved), or a message why it did not accept the template. */
export type PersistTemplateResult = { status: "saved" } | { status: "rejected"; message?: string; details?: string };

/** The answer of `getTreeByProcessId`: of the process the builder keeps id and name, the forms carry all fields. */
type TemplateAnswer = BackendProcess & { forms?: BackendForm[] };

/** The backend answers an unknown template with 404 and the code `process_template_not_found`; any other failure is an error. */
const isTemplateNotFound = (error: ConnectionError) => error.status === 404 && (error.data as { code?: string } | undefined)?.code === "process_template_not_found";

/**
 * The plugin's own API with its own cache, key `process-builder.api`. For now
 * on the endpoints of the backend (spec STORY-017, section 6).
 */
export const processBuilderApi = createPluginApi(
	"process-builder",
	(build) => ({
		/**
		 * The whole template with all its forms and fields, inactive ones included:
		 * one call of `getTreeByProcessId`, the subform of a subform field inside its
		 * `child_forms`. `null` if the backend knows no such template (404 `process_template_not_found`).
		 */
		getTemplate: build.query<Template | null, string>({
			queryFn: async (processId, _api, _extraOptions, baseQuery) => {
				const result = await baseQuery({ url: `getTreeByProcessId?pid=${encodeURIComponent(processId)}&includeInactives=true` });
				if (result.error) return isTemplateNotFound(result.error) ? { data: null } : { error: result.error };
				const answer = result.data as TemplateAnswer | null;
				return { data: answer ? templateFromBackend(answer, answer.forms ?? []) : null };
			},
			providesTags: (_result, _error, processId) => [{ type: "Template", id: processId }],
		}),
		/**
		 * Saves a template (`templateToRequest`). An empty answer means saved; an
		 * answer with a body is the backend's message why it did not accept it. After
		 * a save the cached template is loaded anew when it is opened again.
		 */
		persistTemplate: build.mutation<PersistTemplateResult, TemplateRequest>({
			query: (request) => ({ url: "persistProcessTemplate", method: "POST", body: request }),
			transformResponse: (response: { userMessage?: string; detailedMessage?: string } | null): PersistTemplateResult =>
				response ? { status: "rejected", message: response.userMessage, details: response.detailedMessage } : { status: "saved" },
			invalidatesTags: (result, _error, request) => (result?.status === "saved" ? [{ type: "Template", id: request[0]?.process_id }] : []),
		}),
	}),
	{ tagTypes: ["Template"] },
);

export const { useGetTemplateQuery, usePersistTemplateMutation } = processBuilderApi;
