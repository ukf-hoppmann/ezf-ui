import { createContext, useContext, useState } from "react";

type ShowInactive = [show: boolean, setShow: (show: boolean) => void];

const ShowInactiveContext = createContext<ShowInactive | undefined>(undefined);

/**
 * Hands down whether the list of the processes shows the inactive ones: local
 * state of the page „Prozesse“ (`useState(true)`, on by default), not part of
 * the store and not shared with the overview. The page holds it above the list
 * because the list is built anew whenever another process is chosen or the
 * open one turns read only or editable; state inside it would be lost then.
 */
export const ShowInactiveProvider = ShowInactiveContext.Provider;

/** Whether the inactive processes are listed, and a function that changes it; the state of the page above, or one of its own where there is none. */
export function useShowInactive(): ShowInactive {
	const shared = useContext(ShowInactiveContext);
	const own = useState(true);
	return shared ?? own;
}
