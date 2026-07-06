import { createContext, ReactNode, useContext, useMemo, useState } from "react";
import { AlertModal, AlertType } from "./AlertModal";





//// definition of modal context
export interface ModalContextValue {
    openAlert: (alertInfo: IAlertModal) => Promise<void>;
    closeAlert: () => void;
    openConfirmationDialog: () => Promise<boolean>;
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


    const openAlert = async (alertInfo: IAlertModal) => {
        setAlertModalInfo(alertInfo)
    }



    const closeAlert = () => {
        setAlertModalInfo(null)
    }



    


    const openConfirmationDialog = async () => {
        return true
    }




    const closeConfirmationDialog = () => {

    }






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
                    isOpen={true}
                    closeAlert={closeAlert}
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
