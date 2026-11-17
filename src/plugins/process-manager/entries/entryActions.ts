import { createContext, useContext } from "react";
import type { FormNode } from "../tree/processTree";
import type { ProvisionalEntries } from "../form/useProvisionalEntries";

/** What the page offers to start and give up entries; handed down with `EntryActionsProvider`. */
export type EntryActions = Pick<ProvisionalEntries, "startEntry" | "copyEntry" | "seedOf" | "discard">;

const EntryActionsContext = createContext<EntryActions | undefined>(undefined);
export const EntryActionsProvider = EntryActionsContext.Provider;

/** The actions of the page, or `undefined` where a form is shown outside of it (then nothing offers entries). */
export const useEntryActions = (): EntryActions | undefined => useContext(EntryActionsContext);

const FormNodeContext = createContext<FormNode | undefined>(undefined);
/** Tells the subform fields of a form which node they belong to. */
export const FormNodeProvider = FormNodeContext.Provider;
export const useFormNode = (): FormNode | undefined => useContext(FormNodeContext);
