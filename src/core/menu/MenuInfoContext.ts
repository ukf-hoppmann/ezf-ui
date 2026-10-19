import { createContext } from "react";
import type { MenuInfo } from "./types";

/** The menu infos of this start; without a provider both versions are unknown and there are no links. */
export const MenuInfoContext = createContext<MenuInfo>({ links: {} });
