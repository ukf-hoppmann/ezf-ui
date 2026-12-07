import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PluginRegistryProvider, usePluginSettings } from "../../../../../src/core";
import { PluginIdProvider } from "../../../../../src/core/plugins/PluginIdProvider";
import type { ActivePlugin, PluginRegistry } from "../../../../../src/core/plugins/types";

function registryOf(plugins: Record<string, Record<string, unknown>>): PluginRegistry {
	const none = new Set<string>();
	const active: ActivePlugin[] = Object.entries(plugins).map(([id, settings]) => ({
		id,
		definition: { i18n: { de: {}, en: {}, fr: {} } },
		features: none,
		settings,
	}));
	return {
		active: () => active,
		statuses: () => [],
		features: () => none,
		declaredFeatures: () => none,
		featureFindings: () => ({ unknown: [], notEntered: [] }),
		actions: () => [],
	};
}

function Probe() {
	const settings = usePluginSettings<{ nameSeparator: string }>();
	return <p data-testid="probe">{settings.nameSeparator}</p>;
}

describe("usePluginSettings", () => {
	afterEach(cleanup);

	it("gives a component the settings of its own plugin only", () => {
		const registry = registryOf({ a: { nameSeparator: "#" }, b: { nameSeparator: "!" } });

		render(
			<PluginRegistryProvider registry={registry}>
				<PluginIdProvider id="a">
					<Probe />
				</PluginIdProvider>
			</PluginRegistryProvider>,
		);

		expect(screen.getByTestId("probe").textContent).toBe("#");
	});

	it("throws outside the area of a plugin", () => {
		const registry = registryOf({ a: {} });
		const quiet = () => {};
		const original = console.error;
		console.error = quiet;
		try {
			expect(() =>
				render(
					<PluginRegistryProvider registry={registry}>
						<Probe />
					</PluginRegistryProvider>,
				),
			).toThrow("usePluginSettings must be used inside the area of a plugin");
		} finally {
			console.error = original;
		}
	});

	it("throws for a plugin that is not active", () => {
		const registry = registryOf({ a: {} });
		const original = console.error;
		console.error = () => {};
		try {
			expect(() =>
				render(
					<PluginRegistryProvider registry={registry}>
						<PluginIdProvider id="ghost">
							<Probe />
						</PluginIdProvider>
					</PluginRegistryProvider>,
				),
			).toThrow("plugin 'ghost' is not active");
		} finally {
			console.error = original;
		}
	});
});
