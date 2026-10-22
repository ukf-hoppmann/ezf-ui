import { useLayoutEffect, useMemo, useRef } from "react";
import { useNavigate, type NavigateOptions, type To } from "react-router";
import { unsavedChanges } from "../unsavedChanges/unsavedChanges";

/**
 * Navigates like `useNavigate`, but the guard for unsaved changes
 * (`UnsavedChangesGuard`) lets exactly this navigation through. For a page that
 * leaves on purpose, for example after saving, or after its own question: the
 * user is not asked a second time. The page's report stays; it ends with
 * `dirty` or when the page goes away. The function stays the same over
 * renderings. Needs a data router above it.
 */
export function useNavigateUnguarded(): (to: To, options?: NavigateOptions) => void {
	const navigate = useNavigate();
	const latest = useRef(navigate);
	useLayoutEffect(() => {
		latest.current = navigate;
	});

	return useMemo(() => (to, options) => unsavedChanges.bypassOnce(() => void latest.current(to, options)), []);
}
