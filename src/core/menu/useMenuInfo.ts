import { useContext } from "react";
import { MenuInfoContext } from "./MenuInfoContext";
import type { MenuInfo } from "./types";

/** The versions and links of the nearest `MenuInfoProvider`. */
export function useMenuInfo(): MenuInfo {
	return useContext(MenuInfoContext);
}
