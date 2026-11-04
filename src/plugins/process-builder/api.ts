import { createPluginApi, type ConnectionError } from "../../core";
import type { Form, FormField } from "../process-manager";
import type { Template } from "./model/types";
import { templateFromBackend, type BackendForm, type BackendProcess, type TemplateRequest } from "./model/wire";

/** What the backend answered to saving a template: nothing (saved), or a message why it did not accept the template. */
export type PersistTemplateResult = { status: "saved" } | { status: "rejected"; message?: string; details?: string };

/** The URL of an endpoint of the backend's ProcessTracker: its parameters go URL-encoded into `?param=`. */
const withParam = (endpoint: string, param: string) => `${endpoint}?param=${encodeURIComponent(param)}`;

/** A failed request inside the assembly of a template; carries the error of the connection out of it. */
class RequestFailed extends Error {
	constructor(readonly error: ConnectionError) {
		super("request of the template failed");
	}
}

/**
 * The plugin's own API with its own cache, key `process-builder.api`. For now
 * on the existing endpoints of the backend (spec STORY-017, section 6).
 */
export const processBuilderApi = createPluginApi(
	"process-builder",
	(build) => ({
		/**
		 * The whole template with all its forms and fields, inactive ones included;
		 * `null` if the backend knows no such template. For now assembled from
		 * `getProcessById` and `getFormById` (subforms through `child_form_id`); a later
		 * backend endpoint replaces only this inside.
		 */
		getTemplate: build.query<Template | null, string>({
			queryFn: async (processId, _api, _extraOptions, baseQuery) => {
				async function get<Answer>(url: string): Promise<Answer> {
					const result = await baseQuery({ url });
					if (result.error) throw new RequestFailed(result.error);
					return result.data as Answer;
				}
				const loadForm = (formId: string): Promise<BackendForm> =>
					get<Form>(withParam("getFormById", `template=true&pid=${processId}&fid=${formId}&includeInactives=true`)).then(withSubforms);
				const withSubforms = async (form: BackendForm): Promise<BackendForm> => ({
					...form,
					form_fields: await Promise.all(
						(form.form_fields ?? []).map(async (field: FormField) =>
							field.field_type === "form" && field.child_form_id ? { ...field, child_forms: [await loadForm(field.child_form_id)] } : field,
						),
					),
				});
				try {
					const process = await get<(BackendProcess & { forms?: { form_id: string }[] }) | null>(
						withParam("getProcessById", `template=true&pid=${processId}&includeInactives=true`),
					);
					if (!process) return { data: null };
					const forms = await Promise.all((process.forms ?? []).map((meta) => loadForm(meta.form_id)));
					return { data: templateFromBackend(process, forms) };
				} catch (failure) {
					if (failure instanceof RequestFailed) return { error: failure.error };
					throw failure;
				}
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
