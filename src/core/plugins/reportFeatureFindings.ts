import type { Banners } from "../banners/types";
import type { Logger } from "../logging/types";
import type { FeatureFinding, FeatureFindings } from "./types";

interface ReportFeatureFindingsOptions {
	logger: Logger;
	banners: Banners;
}

/** The names per plugin, in the order of the findings. */
function groupByPlugin(findings: readonly FeatureFinding[]): Map<string, string[]> {
	const grouped = new Map<string, string[]>();
	for (const { plugin, feature } of findings) grouped.set(plugin, [...(grouped.get(plugin) ?? []), feature]);
	return grouped;
}

/**
 * Reports the findings about the features (architecture rule plugins 3.3). Unknown
 * entries of the config are a typo that switches something off unnoticed:
 * one banner for all of them (a state, closed by the user or by the reload;
 * rule core 1) and a log entry per plugin. Declared features without an entry are
 * only logged. The log entries are `warn` because the backend takes them from
 * that level on. Nothing happens without findings.
 */
export function reportFeatureFindings({ unknown, notEntered }: FeatureFindings, { logger, banners }: ReportFeatureFindingsOptions): void {
	const unknownByPlugin = groupByPlugin(unknown);

	for (const [plugin, names] of unknownByPlugin) {
		logger.warn({
			action: "resolve-features",
			message: `plugin '${plugin}': the config enters features that its plugin.json does not declare: ${names.join(", ")}; they count as off`,
			data: { plugin, unknown: names },
		});
	}
	for (const [plugin, names] of groupByPlugin(notEntered)) {
		logger.warn({
			action: "resolve-features",
			message: `plugin '${plugin}': declared features that the config does not enter: ${names.join(", ")}; they are off`,
			data: { plugin, notEntered: names },
		});
	}

	if (unknownByPlugin.size > 0) {
		const entries = [...unknownByPlugin].map(([plugin, names]) => `${plugin}: ${names.join(", ")}`).join("; ");
		banners.show({
			severity: "warning",
			dismissible: true,
			title: { key: "plugins.featuresUnknown.title" },
			message: { key: "plugins.featuresUnknown.message", params: { entries } },
		});
	}
}
