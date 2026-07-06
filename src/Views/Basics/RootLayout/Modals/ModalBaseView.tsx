import { Box } from "@mui/material";
import { useAppSelector } from "../../../../Redux/ReduxStore";


export default function ModalBaseView() {

    // const showAlert = useAppSelector(state => state.warnAndErrorMessage.isOpen);
    const showConfirm = useAppSelector(state => state.confirmationMessage.isOpen);

    return (
        <Box aria-label="Modal Base View Box" >
            {/* {showAlert && <AlertModal />}
            {showConfirm && <ConfirmationModal />} */}
        </Box>
    );
}