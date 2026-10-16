import type { BannerHandle, BannerRequest, Banners, VisibleBanner } from "./types";

interface Entry {
	id: number;
	request: BannerRequest;
	closed: boolean;
	handle: BannerHandle;
}

/**
 * Creates an independent list of banners. The core uses one instance
 * (`banners`); tests create their own. It is not bound to React: anything can
 * show banners, the display (`BannerHost`) shows them.
 */
export function createBanners(): Banners {
	let entries: Entry[] = [];
	let snapshot: readonly VisibleBanner[] = [];
	let nextId = 1;
	const listeners = new Set<() => void>();

	const publish = () => {
		snapshot = entries.map(({ id, request, handle }) => ({ id, request, handle }));
		listeners.forEach((listener) => listener());
	};

	return {
		show(request) {
			const entry: Entry = {
				id: nextId++,
				request,
				closed: false,
				handle: {
					update(patch) {
						if (entry.closed) return;
						entry.request = { ...entry.request, ...patch };
						publish();
					},
					close() {
						if (entry.closed) return;
						entry.closed = true;
						entries = entries.filter((other) => other !== entry);
						publish();
					},
				},
			};
			entries = [...entries, entry];
			publish();
			return entry.handle;
		},

		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},

		getSnapshot: () => snapshot,
	};
}
