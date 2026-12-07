import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PluginRegistryProvider, useFeature } from "../../../../../src/core";
import { logging } from "../../../../../src/core/logging/logging";
import { MemorySink } from "../../../../../src/core/logging/MemorySink";
import { PluginIdProvider } from "../../../../../src/core/plugins/PluginIdProvider";
import type { PluginRegistry } from "../../../../../src/core/plugins/types";

/** A registry that only knows the features; `declared` and `active` per plugin id. */
function registryOf(plugins: Record<string, { declared: string[]; active: string[] }>): PluginRegistry {
	const none = new Set<string>();
	return {
		active: () => [],
		statuses: () => [],
		features: (id) => new Set(plugins[id]?.active ?? []),
		declaredFeatures: (id) => (plugins[id] ? new Set(plugins[id].declared) : none),
		featureFindings: () => ({ unknown: [], notEntered: [] }),
		actions: () => [],
	};
}

function Probe({ feature }: { feature: string }) {
	return <p data-testid={`probe-${feature}`}>{String(useFeature(feature))}</p>;
}

const sink = new MemorySink("use-feature-test");

describe("useFeature", () => {
	beforeEach(() => {
		logging.addSink(sink, { level: "debug" });
	});

	afterEach(() => {
		cleanup();
		logging.removeSink(sink.name);
		sink.entries.length = 0;
		vi.restoreAllMocks();
	});

	// A registry per test: the warning for an unknown feature is remembered per registry.
	let registry: PluginRegistry;
	beforeEach(() => {
		registry = registryOf({ example: { declared: ["table", "form"], active: ["table"] } });
	});

	function renderIn(id: string, ui: React.ReactNode, with_ = registry) {
		return render(
			<PluginRegistryProvider registry={with_}>
				<PluginIdProvider id={id}>{ui}</PluginIdProvider>
			</PluginRegistryProvider>,
		);
	}

	it("is true for an active feature of the own plugin", () => {
		renderIn("example", <Probe feature="table" />);

		expect(screen.getByTestId("probe-table").textContent).toBe("true");
	});

	it("is false for a declared feature that is off, without a warning", () => {
		renderIn("example", <Probe feature="form" />);

		expect(screen.getByTestId("probe-form").textContent).toBe("false");
		expect(sink.entries.filter((e) => e.level === "warn")).toEqual([]);
	});

	it("is false for a feature that the manifest does not declare and warns once, however often it renders", () => {
		const { rerender } = renderIn("example", <Probe feature="tabel" />);
		rerender(
			<PluginRegistryProvider registry={registry}>
				<PluginIdProvider id="example">
					<Probe feature="tabel" />
					<Probe feature="tabel" />
				</PluginIdProvider>
			</PluginRegistryProvider>,
		);

		expect(screen.getAllByTestId("probe-tabel").map((node) => node.textContent)).toEqual(["false", "false"]);
		const warnings = sink.entries.filter((e) => e.level === "warn");
		expect(warnings).toHaveLength(1);
		expect(warnings[0]!.message).toContain("example");
		expect(warnings[0]!.message).toContain("tabel");
	});

	it("warns again for another unknown feature", () => {
		renderIn("example", (
			<>
				<Probe feature="tabel" />
				<Probe feature="fomr" />
			</>
		));

		expect(sink.entries.filter((e) => e.level === "warn")).toHaveLength(2);
	});

	it("lets two plugins with the same feature name see their own", () => {
		const both = registryOf({
			one: { declared: ["table"], active: ["table"] },
			two: { declared: ["table"], active: [] },
		});
		render(
			<PluginRegistryProvider registry={both}>
				<PluginIdProvider id="one">
					<Probe feature="table" />
				</PluginIdProvider>
				<PluginIdProvider id="two">
					<p data-testid="two">
						<Probe feature="table" />
					</p>
				</PluginIdProvider>
			</PluginRegistryProvider>,
		);

		const [one, two] = screen.getAllByTestId("probe-table");
		expect(one!.textContent).toBe("true");
		expect(two!.textContent).toBe("false");
	});

	it("throws outside the area of a plugin", () => {
		vi.spyOn(console, "error").mockImplementation(() => undefined);

		expect(() =>
			render(
				<PluginRegistryProvider registry={registry}>
					<Probe feature="table" />
				</PluginRegistryProvider>,
			),
		).toThrow(/inside the area of a plugin/);
	});

	it("throws without a registry", () => {
		vi.spyOn(console, "error").mockImplementation(() => undefined);

		expect(() =>
			render(
				<PluginIdProvider id="example">
					<Probe feature="table" />
				</PluginIdProvider>,
			),
		).toThrow(/PluginRegistryProvider/);
	});
});
