import { Box } from "@mui/material";


/**
 * Legacy placeholder for the former Redux-driven modal outlet.
 *
 * ModalProvider now renders active alert and confirmation dialogs directly.
 */
export default function ModalBaseView() {

    // const showAlert = useAppSelector(state => state.warnAndErrorMessage.isOpen);

    return (
        <Box aria-label="Modal Base View Box" >
            {/* {showAlert && <AlertModal />}
            {showConfirm && <ConfirmationModal />} */}
        </Box>
    );
}
