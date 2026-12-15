import { describe, expect, it, vi } from "vitest";
import { ConfigError } from "../../../../../src/core/config/ConfigError";
import { loadPluginSelection } from "../../../../../src/core/config/loadPluginSelection";
import type { ConfigSource } from "../../../../../src/core/config/types";
import { createErrors } from "../../../../../src/core/errors/createErrors";
import { createLogging } from "../../../../../src/core/logging/createLogging";
import { createModals } from "../../../../../src/core/modals/createModals";

const errors = () => createErrors({ logging: createLogging(), modals: createModals() });
const valid = (selection: unknown): ConfigSource => ({ load: async () => selection });

/** A file source by path: a value, or an error to throw. */
function files(contents: Record<string, unknown>) {
	const asked: string[] = [];
	const settingsSource = (path: string): ConfigSource => ({
		load: async () => {
			asked.push(path);
			const content = contents[path];
			if (content instanceof Error) throw content;
			if (content === undefined) throw new ConfigError("config-unreachable", `${path} answered with HTTP status 404`);
			return content;
		},
	});
	return { asked, settingsSource };
}

const load = (selection: unknown, settingsSource: (path: string) => ConfigSource) => loadPluginSelection({ source: valid(selection), settingsSource, errors: errors() });

describe("loadPluginSelection: settingsFiles", () => {
	it("puts the content of the file under settings.<name> and drops settingsFiles", async () => {
		const { settingsSource } = files({ "a/paper.json": { slots: [1] } });

		const result = await load({ plugins: { a: { enabled: true, features: { f: true }, settingsFiles: { paper: "a/paper.json" } } } }, settingsSource);

		expect(result).toEqual({ plugins: { a: { enabled: true, features: { f: true }, settings: { paper: { slots: [1] } }, settingsFrom: { paper: "a/paper.json" } } } });
		expect(result!.plugins.a).not.toHaveProperty("settingsFiles");
	});

	it("loads several settings from several files and keeps inline settings of other names", async () => {
		const { settingsSource } = files({ "one.json": { x: 1 }, "two.json": [2] });

		const result = await load({ plugins: { a: { enabled: true, settings: { inline: true }, settingsFiles: { one: "one.json", two: "two.json" } } } }, settingsSource);

		expect(result!.plugins.a!.settings).toEqual({ inline: true, one: { x: 1 }, two: [2] });
	});

	it("loads a file that two entries name only once", async () => {
		const { settingsSource, asked } = files({ "shared.json": { x: 1 } });

		const result = await load({ plugins: { a: { enabled: true, settingsFiles: { s: "shared.json" } }, b: { enabled: false, settingsFiles: { s: "shared.json" } } } }, settingsSource);

		expect(asked).toEqual(["shared.json"]);
		expect(result!.plugins.b!.settings).toEqual({ s: { x: 1 } });
	});

	it("also loads the files of a switched-off plugin", async () => {
		const { settingsSource } = files({ "x.json": { y: 1 } });

		const result = await load({ plugins: { a: { enabled: false, settingsFiles: { s: "x.json" } } } }, settingsSource);

		expect(result!.plugins.a!.settings).toEqual({ s: { y: 1 } });
	});

	it("leaves a selection without settingsFiles as it is and asks for no file", async () => {
		const { settingsSource, asked } = files({});
		const selection = { plugins: { a: { enabled: true, settings: { s: 1 } } } };

		await expect(load(selection, settingsSource)).resolves.toEqual(selection);

		expect(asked).toEqual([]);
	});

	it("asks the file next to /plugins.json by default", async () => {
		const fetchMock = vi.fn(async (url: string) => new Response(JSON.stringify(url === "/plugins.json" ? { plugins: { a: { enabled: true, settingsFiles: { s: "a/s.json" } } } } : { v: 1 }), { status: 200 }));
		vi.stubGlobal("fetch", fetchMock);
		try {
			const result = await loadPluginSelection({ errors: errors() });

			expect(fetchMock).toHaveBeenCalledWith("/a/s.json", { cache: "no-store" });
			expect(result!.plugins.a!.settings).toEqual({ s: { v: 1 } });
		} finally {
			vi.unstubAllGlobals();
		}
	});

	it.each([
		["a missing file", { "a.json": undefined }, "settings-file-unreachable"],
		["a file without JSON", { "a.json": new ConfigError("config-not-json", "a.json does not contain JSON") }, "settings-file-not-json"],
	])("records %s as a problem of the plugin only, and the start goes on", async (_name, contents, code) => {
		const { settingsSource } = files(contents as Record<string, unknown>);

		const result = await load({ plugins: { a: { enabled: true, settingsFiles: { s: "a.json" } }, b: { enabled: true } } }, settingsSource);

		expect(result!.plugins.a!.settingsProblem).toMatchObject({ code });
		expect(result!.plugins.a!.settingsProblem!.message).toContain("a.json");
		expect(result!.plugins.b).toEqual({ enabled: true });
	});

	it("records a setting in settings and settingsFiles as a conflict, without asking the file", async () => {
		const { settingsSource, asked } = files({ "a.json": { x: 1 } });

		const result = await load({ plugins: { a: { enabled: true, settings: { s: 1 }, settingsFiles: { s: "a.json" } } } }, settingsSource);

		expect(result!.plugins.a!.settingsProblem).toMatchObject({ code: "settings-file-conflict" });
		expect(result!.plugins.a!.settingsProblem!.message).toContain("s");
		expect(asked).toEqual([]);
	});
});
