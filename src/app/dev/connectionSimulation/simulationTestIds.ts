// TEMPORARY (TASK-040): removed again with `git revert` of the commit "temporär" after the manual test.

/** Test ids of the connection simulation page (architecture rule 7). */
export const simulationTestIds = {
	page: "app.connection-simulation",
	unreachable: "app.connection-simulation-unreachable",
	serverError: "app.connection-simulation-server-error",
	send: "app.connection-simulation-send",
	result: "app.connection-simulation-result",
} as const;
