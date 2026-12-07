import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { PluginRegistryProvider, useFeature } from "../../../../../src/core";
import { PageHeaderContext } from "../../../../../src/core/navigation/PageHeaderContext";
import { usePageHeader } from "../../../../../src/core/navigation/usePageHeader";
import { PluginIdProvider } from "../../../../../src/core/plugins/PluginIdProvider";
import type { PluginRegistry } from "../../../../../src/core/plugins/types";

const registry: PluginRegistry = {
	active: () => [],
	statuses: () => [],
	features: () => new Set(["table"]),
	declaredFeatures: () => new Set(["table"]),
	featureFindings: () => ({ unknown: [], notEntered: [] }),
	actions: () => [],
};

function HeaderButton() {
	return <p data-testid="button">{String(useFeature("table"))}</p>;
}

function Page() {
	usePageHeader(<HeaderButton />);
	return <p>Seite</p>;
}

/** Renders the page like `SubLayout` does: its header content is shown outside of the page's tree. */
function Layout({ pluginId }: { pluginId?: string }) {
	let header: ReactNode;
	const set = (content: ReactNode) => {
		header = content;
	};
	const page = (
		<PageHeaderContext value={{ enabled: true, set }}>
			<Page />
		</PageHeaderContext>
	);
	return { page: pluginId ? <PluginIdProvider id={pluginId}>{page}</PluginIdProvider> : page, header: () => header };
}

describe("usePageHeader: plugin of the page", () => {
	afterEach(cleanup);

	it("lets the header content of a plugin page ask for the features of that plugin", () => {
		const layout = Layout({ pluginId: "example" });
		render(layout.page);

		render(<PluginRegistryProvider registry={registry}>{layout.header()}</PluginRegistryProvider>);

		expect(screen.getByTestId("button").textContent).toBe("true");
	});

	it("leaves the header content of a page without a plugin as it is", () => {
		const layout = Layout({});
		render(layout.page);

		expect((layout.header() as { type: unknown }).type).toBe(HeaderButton);
	});
});
