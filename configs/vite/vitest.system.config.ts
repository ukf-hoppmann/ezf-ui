import { defineConfig } from "vitest/config";

// Systemtests im Browser (Selenium); nicht Teil von `npm test`
// (siehe tests/README.md). Kein React-Plugin und keine Browser-Umgebung:
// Die Tests laufen in Node und steuern den Browser von außen.
export default defineConfig({
	test: {
		include: ["tests/implementation/system/**/*.test.ts"],
		environment: "node",
		fileParallelism: false,
		testTimeout: 120_000,
		hookTimeout: 120_000,
	},
});
