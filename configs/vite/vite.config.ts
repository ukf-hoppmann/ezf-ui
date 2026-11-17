import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

// The project root is two levels up; index.html and public/ live there.
const root = fileURLToPath(new URL("../..", import.meta.url));

export default defineConfig({
	root,
	plugins: [react()],
	// Plugins are loaded dynamically at runtime, so the dependency scanner
	// cannot find their imports from index.html. Scan them up front to avoid
	// re-optimization (and stale chunk hashes) when a plugin is first opened.
	optimizeDeps: {
		entries: ["index.html", "src/**/*.{ts,tsx}"],
	},
});
