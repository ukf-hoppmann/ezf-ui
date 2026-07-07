import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react";
import { AlertModal, AlertType } from "./AlertModal";
import ConfirmationModal from "./ConfirmationModal";





//// definition of modal context
export interface ModalContextValue {
    openAlert: (alertInfo: IAlertModal) => Promise<void>;
    closeAlert: () => void;
    openConfirmationDialog: (confirmationModalInfo: IConfirmationModal) => Promise<boolean>;
    closeConfirmationDialog: () => void
}


export const ModalContext = createContext<ModalContextValue | undefined>(undefined);


interface IAlertModal {
    alertType?: AlertType; // Type of alert (e.g., "error", "warning", "info", "success")
    modalHeader?: string;
    userMessage?: string;
    detailedMessage?: string;
}


interface IConfirmationModal {

}



//// Implementation of modal provider

export function ModalProvider({ children }: { children: ReactNode }) {
    const [alertModalInfo, setAlertModalInfo] = useState<IAlertModal | null>(null);
    const [confirmationModalInfo, setConfirmationModalInfo] = useState<IConfirmationModal | null>(null);

    const openAlert = useCallback(async (alertInfo: IAlertModal) => {
        setAlertModalInfo(alertInfo)
    }, [])



    const closeAlert = useCallback(() => {
        setAlertModalInfo(null)
    }, [])






    const openConfirmationDialog = useCallback(async (confirmationModalInfo: IConfirmationModal) => {
        setConfirmationModalInfo(confirmationModalInfo)
        return true
    }, [])




    const closeConfirmationDialog = useCallback(() => {
        setConfirmationModalInfo(null)
    }, [])






	const contextValue = useMemo<ModalContextValue>(
		() => ({
            openAlert,
            closeAlert,
            openConfirmationDialog,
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
