import { createContext } from "react";

/** Id of the plugin whose area is rendered (set by `PageHost`); none outside a plugin area. */
export const PluginIdContext = createContext<string | undefined>(undefined);
