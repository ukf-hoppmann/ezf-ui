import type { ReactNode } from "react";
import { PluginIdContext } from "./PluginIdContext";

interface PluginIdProviderProps {
	/** The plugin the components below belong to. */
	id: string;
	children: ReactNode;
}

/** Tells the components below which plugin they belong to (see `useFeature`). */
export function PluginIdProvider({ id, children }: PluginIdProviderProps) {
	return <PluginIdContext value={id}>{children}</PluginIdContext>;
}
