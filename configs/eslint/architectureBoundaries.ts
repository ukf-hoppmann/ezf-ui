/**
 * ESLint rule `architecture/boundaries`: checks relative imports against
 * docs/development/architecture.md (rules 0.1, 1.2–1.4, 2.1).
 *
 * Imports of packages are not checked. Imports between plugins are always
 * reported until the plugin definition carries `requires` (STORY-003).
 *
 * Runs without a build step: Node strips the types when ESLint loads it, so
 * only erasable TypeScript syntax is allowed here.
 */
import type { Rule } from "eslint";
import path from "node:path";

type Layer = "app" | "core" | "shared" | "plugin" | "src_old" | "tests" | "other";

type Unit = {
	layer: Layer;
	/** Folder of the unit relative to the project root, e.g. `src/core`. */
	root: string;
};

type Options = { root?: string };

const productionLayers: ReadonlySet<Layer> = new Set(["app", "core", "shared", "plugin"]);

/** Layers each production layer may import from (rule 1.2). */
const allowedTargets: Record<string, ReadonlySet<Layer>> = {
	app: new Set(["core", "plugin"]),
	core: new Set(["shared"]),
	plugin: new Set(["core", "shared"]),
	shared: new Set(),
};

function classify(relativePath: string): Unit {
	const parts = relativePath.split("/");

	if (parts[0] === "src_old") return { layer: "src_old", root: "src_old" };
	if (parts[0] === "tests") return { layer: "tests", root: "tests" };
	if (parts[0] === "src") {
		if (parts[1] === "app" || parts[1] === "core" || parts[1] === "shared") {
			return { layer: parts[1], root: `src/${parts[1]}` };
		}
		if (parts[1] === "plugins" && parts[2]) {
			return { layer: "plugin", root: `src/plugins/${parts[2]}` };
		}
	}
	return { layer: "other", root: "" };
}

function isPublicEntry(target: string, unit: Unit): boolean {
	return target === unit.root || target === `${unit.root}/index` || target === `${unit.root}/index.ts`;
}

function toPosix(p: string): string {
	return p.split(path.sep).join("/");
}

export const boundaries: Rule.RuleModule = {
	meta: {
		type: "problem",
		docs: {
			description: "Enforce the layer and public-API rules of docs/development/architecture.md",
		},
		schema: [
			{
				type: "object",
				properties: { root: { type: "string" } },
				additionalProperties: false,
			},
		],
		messages: {
			srcOld: "Nothing may import from src_old; copy and adapt instead (architecture rule 0.1).",
			testCode: "Production code must not import test code (architecture rule 1.4).",
			direction: "'{{from}}' must not import from '{{to}}' (architecture rule 1.2).",
			coreToPlugin: "core must not import from a plugin (architecture rule 1.3).",
			pluginToPlugin:
				"A plugin must not import from another plugin; imports via `requires` come with the plugin definition (architecture rule 1.2).",
			deepImport: "Import '{{to}}' only through its public API '{{entry}}' (architecture rule 2.1).",
		},
	},

	create(context) {
		const options = (context.options[0] ?? {}) as Options;
		const projectRoot = options.root ?? context.cwd;
		const importerUnit = classify(toPosix(path.relative(projectRoot, context.filename)));

		function check(node: Rule.Node, source: unknown): void {
			if (typeof source !== "string" || !source.startsWith(".")) return;

			const absolute = path.resolve(path.dirname(context.filename), source);
			const target = toPosix(path.relative(projectRoot, absolute));
			const targetUnit = classify(target);

			if (targetUnit.layer === "src_old") {
				context.report({ node, messageId: "srcOld" });
				return;
			}
			if (!productionLayers.has(importerUnit.layer)) return;

			if (targetUnit.layer === "tests") {
				context.report({ node, messageId: "testCode" });
				return;
			}
			if (!productionLayers.has(targetUnit.layer) || targetUnit.root === importerUnit.root) return;

			if (!allowedTargets[importerUnit.layer].has(targetUnit.layer)) {
				const messageId =
					importerUnit.layer === "core" && targetUnit.layer === "plugin"
						? "coreToPlugin"
						: importerUnit.layer === "plugin" && targetUnit.layer === "plugin"
							? "pluginToPlugin"
							: "direction";
				context.report({ node, messageId, data: { from: importerUnit.root, to: targetUnit.root } });
				return;
			}
			if (!isPublicEntry(target, targetUnit)) {
				context.report({ node, messageId: "deepImport", data: { to: target, entry: targetUnit.root } });
			}
		}

		return {
			ImportDeclaration: (node) => check(node, node.source.value),
			ExportNamedDeclaration: (node) => check(node, node.source?.value),
			ExportAllDeclaration: (node) => check(node, node.source.value),
			ImportExpression: (node) => check(node, node.source.type === "Literal" ? node.source.value : undefined),
		};
	},
};
