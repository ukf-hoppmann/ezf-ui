import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from "react";
import { AlertModal } from "./AlertModal";
import { AlertColor } from "@mui/material";
import { ConfirmationData, ConfirmationModal, ConfirmationModalRequest, ConfirmationResponse } from "./ConfiModal";


export type AlertType = AlertColor | undefined


//// definition of modal context
export interface ModalContextValue {
    openAlert: (alertInfo: IAlertModal) => Promise<void>;
    closeAlert: () => void;
    openConfirmationDialogWithBody: <TData extends ConfirmationData>(confirmationModalInfo: ConfirmationModalRequest<TData>) => Promise<ConfirmationResponse<TData>>;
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
    const [confirmationModalInfo, setConfirmationModalInfo] = useState<ConfirmationModalRequest | null>(null);
    const confirmationResolverRef = useRef<((response: ConfirmationResponse<ConfirmationData>) => void) | null>(null);


    const openAlert = useCallback(async (alertInfo: IAlertModal) => {
        setAlertModalInfo(alertInfo)
    }, [])



    const closeAlert = useCallback(() => {
        setAlertModalInfo(null)
    }, [])



    // const openConfirmationDialog = useCallback(
	// 	<TData extends ConfirmationData>(
	// 		confirmationModalInfo: ConfirmationModalRequest<TData>,
	// 	) => {
	// 		setConfirmationModalInfo(
	// 			confirmationModalInfo as unknown as ConfirmationModalRequest<ConfirmationData>,
	// 		);

	// 		return new Promise<ConfirmationResponse<TData>>((resolve) => {
	// 			confirmationResolverRef.current = resolve as (
	// 				response: ConfirmationResponse<ConfirmationData>,
	// 			) => void;
	// 		});
	// 	},
	// 	[],
	// ); 



    const openConfirmationDialogWithBody = useCallback(
		<TData extends ConfirmationData>(
			confirmationModalInfo: ConfirmationModalRequest<TData>,
		) => {
			setConfirmationModalInfo(
				confirmationModalInfo as unknown as ConfirmationModalRequest<ConfirmationData>,
			);

			return new Promise<ConfirmationResponse<TData>>((resolve) => {
				confirmationResolverRef.current = resolve as (
					response: ConfirmationResponse<ConfirmationData>,
				) => void;
			});
		},
		[],
	);


    const handleConfirmationResponse = useCallback(
		(response: ConfirmationResponse<ConfirmationData>) => {
			setConfirmationModalInfo(null);

			confirmationResolverRef.current?.(response);
			confirmationResolverRef.current = null;
		},
		[],
	);


    const closeConfirmationDialog = useCallback(() => {
		if (!confirmationModalInfo) return;

		handleConfirmationResponse({
			buttonSelection: false,
			data: confirmationModalInfo.initialData,
		});
	}, [confirmationModalInfo, handleConfirmationResponse]);










	const contextValue = useMemo<ModalContextValue>(
		() => ({
            openAlert,
            closeAlert,
            openConfirmationDialogWithBody,
            closeConfirmationDialog,
		}),
		[],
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
