import type { ReactNode } from "react";
import { MenuInfoContext } from "./MenuInfoContext";
import type { MenuInfo } from "./types";

interface MenuInfoProviderProps {
	info: MenuInfo;
	children: ReactNode;
}

/** Provides the versions and links that `src/app` collected to the app menu below. */
export function MenuInfoProvider({ info, children }: MenuInfoProviderProps) {
	return <MenuInfoContext.Provider value={info}>{children}</MenuInfoContext.Provider>;
}
