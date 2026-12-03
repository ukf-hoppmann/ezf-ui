import { useGetSnvStateQuery } from "../api";
import { toLoadedState, type LoadedState } from "./loadedState";

/**
 * The loaded state of the session as the backend reports it, for every view
 * of the area "Genetics" and for plugins that require `molecular-data`. The
 * state is asked for as long as a component uses this hook, and again when
 * the browser tab comes back to the foreground; nothing is polled, so the
 * timers of the backend run out when nobody looks. The state is never kept
 * anywhere else (rule 4.1 of the scope).
 */
export function useLoadedState(): LoadedState {
	const query = useGetSnvStateQuery(undefined, { refetchOnFocus: true });
	return toLoadedState({ data: query.data, isError: query.isError, error: query.error, refetch: query.refetch });
}
