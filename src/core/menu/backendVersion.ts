export interface CreateBackendVersionOptions {
	/** Complete address of the backend (`api.url`). */
	url: string;
	/** The global `fetch` by default. */
	fetch?: (url: string, init: RequestInit) => Promise<Response>;
}

/** The version of the backend as the app menu shows it. */
export interface BackendVersion {
	/**
	 * Asks `<url>/version`, which needs no login. A version once received is kept until the page
	 * reloads; any failure answers `undefined` without a dialog, and the next call asks again.
	 */
	get(): Promise<string | undefined>;
}

/** Creates the query of the backend version; `src/app` does this once the app config is loaded. */
export function createBackendVersion({ url, fetch = (input, init) => globalThis.fetch(input, init) }: CreateBackendVersionOptions): BackendVersion {
	let version: string | undefined;
	let pending: Promise<string | undefined> | undefined;

	const ask = async (): Promise<string | undefined> => {
		try {
			const response = await fetch(`${url}/version`, { credentials: "include" });
			if (!response.ok) return undefined;
			const text = (await response.text()).trim();
			return text === "" ? undefined : text;
		} catch {
			return undefined;
		}
	};

	return {
		get() {
			if (version !== undefined) return Promise.resolve(version);
			pending ??= ask().then((answer) => {
				version = answer;
				pending = undefined;
				return answer;
			});
			return pending;
		},
	};
}
