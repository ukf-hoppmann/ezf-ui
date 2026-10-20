import { useLocation } from "react-router";

/** Shows the current address (path and query) so that a test can read it. */
export function LocationProbe({ testId }: { testId: string }) {
	const { pathname, search } = useLocation();
	return <span data-testid={testId}>{pathname + search}</span>;
}
