import { act, fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { processBuilderTestIds } from "../../src/plugins/process-builder";
import { catalogue } from "../../src/app/plugins/catalogue";
import { startPlugins } from "../../src/app/plugins/startPlugins";
import { AppRouter, AuthProvider, createAppRouter, createAppStore, initI18n, ModalHost, PluginRegistryProvider, StoreProvider, type PluginSelection } from "../../src/core";
import { fakeAuth } from "./fakeAuth";
import { fakeConnection, type FakeAnswer } from "./fakeBackend";
import { jsonAnswer } from "./patientHost";
import { coreContributions } from "../../src/app/coreContributions";

export const editor = "/process-manager/processes/process-builder/editor";

const field = (id: string, label: string, order: number, extra: Record<string, unknown> = {}) => ({
	field_id: id,
	field_name: `Studie|$|Basis|$|${label}`,
	field_label: label,
	field_type: "str",
	field_order: order,
	field_value: null,
	active: true,
	field_regex_restriction: id === "a" ? "^\\d+$" : undefined,
	...extra,
});

/** The form `c1`, the subform of the field `s`. */
const subform = (fields: Record<string, unknown>[] = [field("m", "Name", 0)]) => ({ form_id: "c1", form_name: "k", form_label: "Medikation", form_position: 0, active: true, form_fields: fields });

/** The main form `f1` "Basis" of the template `t1`; `fields` are its fields, `subformFields` those of the subform `c1`. */
export const mainForm = (fields: Record<string, unknown>[] = [field("a", "Alter", 0, { field_type: "integer" }), field("s", "Medikation", 1, { field_type: "form", child_form_id: "c1" })], subformFields?: Record<string, unknown>[]) => ({
	form_id: "f1",
	form_name: "Studie|$|Basis",
	form_label: "Basis",
	form_position: 0,
	active: null,
	form_fields: fields.map((item) => (item.field_type === "form" ? { ...item, child_forms: [subform(subformFields)] } : item)),
});

/** The answer of `getTreeByProcessId` for the template `t1` "Studie" with the given main forms. */
export const templateAnswer = (forms: unknown[] = [mainForm()]) => ({ process_id: "t1", process_name: "Studie", current_step: 1, forms });

/** The backend knows the template `t1` "Studie" with the main form "Basis" (Alter, Medikation with a subform "Name"). */
export const loadAnswers: Record<string, FakeAnswer> = {
	"/getTreeByProcessId": (request) => {
		const pid = new URL(request.url).searchParams.get("pid");
		if (pid === "t1") return jsonAnswer(templateAnswer());
		return new Response(JSON.stringify({ status: 404, code: "process_template_not_found", user_message: "The requested process template was not found", detailed_message: pid }), {
			status: 404,
			headers: { "Content-Type": "application/json" },
		});
	},
	"/getProcessListById": () =>
		jsonAnswer([
			{ process_id: "t1", process_name: "Studie", current_step: 0, changed_at: "x", created_at: "x" },
			{ process_id: "t2", process_name: "Zweite", current_step: 0, changed_at: "x", created_at: "x" },
		]),
};

/** What the running test sees of the app: the saved bodies, the answer to saving, the address, the fake backend. */
export const host = {
	saved: [] as { url: string; body: unknown }[],
	saveAnswer: (): Response => new Response(null),
	where: () => "",
	backend: undefined as unknown as ReturnType<typeof fakeConnection>,
};

export function resetHost() {
	host.saved = [];
	host.saveAnswer = () => new Response(null);
}

const persistAnswer: FakeAnswer = async (request) => {
	host.saved.push({ url: request.url, body: await request.clone().json() });
	return host.saveAnswer();
};

/** The app started at `path` on a fake backend that knows the template `t1`. */
export async function startEditor(path: string, extra: Record<string, FakeAnswer> = {}, lng = "de", settings?: Record<string, unknown>) {
	const i18n = await initI18n({ lng });
	const config: PluginSelection = { plugins: { patient: { enabled: true }, "process-manager": { enabled: true }, "process-builder": { enabled: true, ...(settings ? { settings } : {}) } } };
	const registry = await startPlugins({ config, catalogue, i18n, coreContributions });
	if (!registry) throw new Error("the plugins did not start");
	host.backend = fakeConnection({ ...loadAnswers, "/persistProcessTemplate": persistAnswer, ...extra });
	const store = createAppStore({ registry, connection: host.backend.connection });
	const router = createAppRouter({ registry, coreContributions, initialEntries: [path] });
	host.where = () => router.state.location.pathname + router.state.location.search;
	await act(async () => {
		render(
			<I18nextProvider i18n={i18n}>
				<AuthProvider auth={fakeAuth()}>
					<PluginRegistryProvider registry={registry}>
						<StoreProvider store={store}>
							<ModalHost />
							<AppRouter router={router} />
						</StoreProvider>
					</PluginRegistryProvider>
				</AuthProvider>
			</I18nextProvider>,
		);
	});
}

/** The input for the name of the template: a click on the name in the card turns it into the input (it stays one while it is open). */
export function nameInput(): HTMLInputElement {
	const name = screen.queryByTestId(processBuilderTestIds.nameButton);
	if (name) fireEvent.click(name);
	return screen.getByTestId(processBuilderTestIds.nameField) as HTMLInputElement;
}
