import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from "react";
import { AlertModal } from "./AlertModal";
import { AlertColor } from "@mui/material";
import { AnyConfirmationModalRequest, ConfirmationData, ConfirmationModal, ConfirmationModalRequest, ConfirmationModalRequestWithBody, ConfirmationResponse } from "./ConfirmationModal";


/** Severity passed through to MUI alerts; undefined keeps the default alert styling. */
export type AlertType = AlertColor | undefined


/**
 * Modal API exposed to descendants of ModalProvider.
 *
 * Confirmation helpers resolve only after the user responds or the dialog is closed.
 */
export interface ModalContextValue {
    /**
     * Shows an alert dialog.
     *
     * @param alertInfo - Message, severity, and optional details rendered in the alert.
     * @returns Resolves after the alert request is queued, not after dismissal.
     */
    openAlert: (alertInfo: IAlertModal) => Promise<void>;

    /** Closes the currently displayed alert dialog, if any. */
    closeAlert: () => void;

    /**
     * Opens a confirmation dialog with a custom body and resolves after the user responds.
     *
     * @template TData - Shape of the body data returned with the confirmation response.
     * @param confirmationModalInfo - Dialog content, initial body data, and body renderer.
     * @returns The selected button together with the latest body data.
     */
    openConfirmationDialogWithBody: <TData extends ConfirmationData>(
        confirmationModalInfo: ConfirmationModalRequestWithBody<TData>,
    ) => Promise<ConfirmationResponse<TData>>;

    /**
     * Opens a plain confirmation dialog and resolves after the user responds.
     *
     * @param confirmationModalInfo - Dialog content, button labels, and severity.
     * @returns True only when the user confirms the dialog.
     */
    openConfirmationDialog: (confirmationModalInfo: ConfirmationModalRequest) => Promise<boolean>;

    /**
     * Cancels the active confirmation dialog and resolves pending confirmation promises as declined.
     *
     * Body confirmations resolve with their initial data because the provider does not own body-local state.
     */
    closeConfirmationDialog: () => void
}


/** Shared modal context. Prefer useModals so missing providers fail with a clear error. */
export const ModalContext = createContext<ModalContextValue | undefined>(undefined);


interface IAlertModal {
    /** Controls the MUI alert severity and translated alert title. */
    alertType?: AlertType;

    /** Optional alert header metadata; AlertModal currently derives its title from alertType. */
    modalHeader?: string;

    /** Main message rendered in the alert body. */
    userMessage?: string;

    /** Optional diagnostic details rendered in the expandable section. */
    detailedMessage?: string;
}





/**
 * Provides a root-level modal layer for alert and confirmation workflows.
 *
 * @remarks Only one confirmation request should be active at a time; callers should await
 * the returned promise before opening another confirmation dialog.
 */
export function ModalProvider({ children }: { children: ReactNode }) {
    const [alertModalInfo, setAlertModalInfo] = useState<IAlertModal | null>(null);
    const [confirmationModalInfo, setConfirmationModalInfo] = useState<AnyConfirmationModalRequest<ConfirmationData> | null>(null);

    // Resolver refs keep pending promises stable while the modal itself is rendered through React state.
    const confirmationBodyResolverRef = useRef<((response: ConfirmationResponse<ConfirmationData>) => void) | null>(null);
    const confirmationBooleanResolverRef = useRef<((response: boolean) => void) | null>(null);


    const openAlert = useCallback(async (alertInfo: IAlertModal) => {
        setAlertModalInfo(alertInfo)
    }, [])



    const closeAlert = useCallback(() => {
        setAlertModalInfo(null)
    }, [])




    const openConfirmationDialog = useCallback(
		(confirmationModalInfo: ConfirmationModalRequest) => {
			setConfirmationModalInfo(confirmationModalInfo);

			return new Promise<boolean>((resolve) => {
				confirmationBooleanResolverRef.current = resolve;
			});
		},
		[],
	);

    const openConfirmationDialogWithBody = useCallback(
		<TData extends ConfirmationData>(
			confirmationModalInfo: ConfirmationModalRequestWithBody<TData>,
		) => {
			setConfirmationModalInfo(
				confirmationModalInfo as unknown as ConfirmationModalRequestWithBody<ConfirmationData>,
			);

			return new Promise<ConfirmationResponse<TData>>((resolve) => {
				confirmationBodyResolverRef.current = resolve as (
					response: ConfirmationResponse<ConfirmationData>,
				) => void;
			});
		},
		[],
	);


    const handleConfirmationResponse = useCallback(
		(response: ConfirmationResponse<ConfirmationData>) => {
			setConfirmationModalInfo(null);

			confirmationBooleanResolverRef.current?.(response.buttonSelection);
			confirmationBooleanResolverRef.current = null;

			confirmationBodyResolverRef.current?.(response);
			confirmationBodyResolverRef.current = null;
		},
		[],
	);




    const closeConfirmationDialog = useCallback(() => {
		if (!confirmationModalInfo) return;

        // External cancellation cannot read the custom body component's current local state.
		handleConfirmationResponse({
			buttonSelection: false,
			data: hasConfirmationBody(confirmationModalInfo)
				? confirmationModalInfo.initialData
				: {},
		});
	}, [confirmationModalInfo, handleConfirmationResponse]);







	const contextValue = useMemo<ModalContextValue>(
		() => ({
            openAlert,
            closeAlert,
            openConfirmationDialogWithBody,
            openConfirmationDialog,
            closeConfirmationDialog,
		}),
		[openAlert, closeAlert, openConfirmationDialogWithBody, openConfirmationDialog, closeConfirmationDialog],
	);


    function renderModalContent() {
        if (alertModalInfo) {
            // Alerts have render priority; a pending confirmation remains queued until the alert closes.
            return(
                <AlertModal 
                    {...alertModalInfo}
                    closeAlert={closeAlert}
                />
            )
        }

        if (confirmationModalInfo) {
            
            return(
                <ConfirmationModal
                    onResponse={handleConfirmationResponse}
                    request={confirmationModalInfo}
                />
            )
        }
    }




	return (
		<ModalContext.Provider value={contextValue}>
			{children}
            {renderModalContent()}
		</ModalContext.Provider>
	);
}




/**
 * Returns the modal API from the nearest ModalProvider.
 *
 * @returns The modal API used to open and close alert or confirmation dialogs.
 */
export function useModals() {
	const context = useContext(ModalContext);

	if (!context) {
		throw new Error("useModal must be used within ModalProvider");
	}

	return context;
}



/** Narrows a confirmation request to the variant that renders a stateful custom body. */
function hasConfirmationBody<TData extends ConfirmationData>(
  request: AnyConfirmationModalRequest<TData>,
): request is ConfirmationModalRequestWithBody<TData> {
  return "body" in request;
}
