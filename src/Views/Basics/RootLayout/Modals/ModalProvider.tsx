import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from "react";
import { AlertModal } from "./AlertModal";
import { AlertColor } from "@mui/material";
import { AnyConfirmationModalRequest, ConfirmationData, ConfirmationModal, ConfirmationModalRequest, ConfirmationModalRequestWithBody, ConfirmationResponse } from "./ConfirmationModal";


export type AlertType = AlertColor | undefined


//// definition of modal context
export interface ModalContextValue {
    openAlert: (alertInfo: IAlertModal) => Promise<void>;
    closeAlert: () => void;
    // openConfirmationDialogWithBody: <TData extends ConfirmationData>(confirmationModalInfo: ConfirmationModalRequest<TData>) => Promise<ConfirmationResponse<TData>>;
    openConfirmationDialogWithBody: <TData extends ConfirmationData>(confirmationModalInfo: ConfirmationModalRequestWithBody<TData>) => Promise<ConfirmationResponse<TData>>;
    openConfirmationDialog: (confirmationModalInfo: ConfirmationModalRequest) => Promise<boolean>;
    closeConfirmationDialog: () => void
}


export const ModalContext = createContext<ModalContextValue | undefined>(undefined);


interface IAlertModal {
    alertType?: AlertType; // Type of alert (e.g., "error", "warning", "info", "success")
    modalHeader?: string;
    userMessage?: string;
    detailedMessage?: string;
}





//// Implementation of modal provider

export function ModalProvider({ children }: { children: ReactNode }) {
    const [alertModalInfo, setAlertModalInfo] = useState<IAlertModal | null>(null);
    const [confirmationModalInfo, setConfirmationModalInfo] = useState<AnyConfirmationModalRequest<ConfirmationData> | null>(null);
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




export function useModals() {
	const context = useContext(ModalContext);

	if (!context) {
		throw new Error("useModal must be used within ModalProvider");
	}

	return context;
}



// helper
function hasConfirmationBody<TData extends ConfirmationData>(request: AnyConfirmationModalRequest<TData>,): request is ConfirmationModalRequestWithBody<TData> {
  return "body" in request;
}
