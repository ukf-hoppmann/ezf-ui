import { Navigate, useLocation } from "react-router";
import { withContext } from "./contextParameters";

interface NavigateKeepingContextProps {
	/** The path of the view to redirect to; no query. */
	to: string;
	/** The context parameters of the active plugins. */
	contextParameters: readonly string[];
}

/** A redirect that replaces the entry in the history and carries the context parameters of the current address along. */
export function NavigateKeepingContext({ to, contextParameters }: NavigateKeepingContextProps) {
	const { search } = useLocation();
	return <Navigate to={withContext(to, search, contextParameters)} replace />;
}
