import { PersonAdd } from "@mui/icons-material";
import { Box, Button, Grid2, Modal, Paper, Stack } from "@mui/material";
import { useState } from "react";
import CurrentPatient from "../GeneralComponents/CurrentPatientField";
import PatientCoreDataView from "../PatientCoreDataView/PatientCoreDataView";
import { sxBuilder, sxChoices } from "../../../Redux/Styling/SlotProps";




export default function PatientOverviewHeader() {



    return (
        <Paper>
            <Grid2 container spacing={1}>
                <Grid2>
                    <NewPatientButton />
                </Grid2>

                <Grid2 size={2} >
                    <CurrentPatient />
                </Grid2>

            </Grid2>
            <Stack direction="row" spacing={2}>
            </Stack>
        </Paper>
    )
}






function NewPatientButton() {
    //   const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    //   const isOpen = Boolean(anchorEl);
      const [isOpen, setOpen] = useState<boolean>(false)
    
    return (
        <>
            <Button 
                variant="outlined"
                startIcon={<PersonAdd />}
                sx={{m: 1}}
                onClick={(e) => setOpen(true)}
            >
                New Patient
            </Button>

            <NewPatientPopover 
                // anchorEl={anchorEl}
                // setAnchorEl={setAnchorEl}
                isOpen={isOpen}
                setOpen={setOpen}
            />
        </>
    )
}





interface INewPatientPopoerProps {
    isOpen: boolean,
    setOpen: (event: boolean) => void
    // setAnchorEl: (event: HTMLButtonElement | null) => void
    // anchorEl: HTMLButtonElement | null
}

function NewPatientPopover(props: INewPatientPopoerProps) {

    console.log(props.isOpen);
    

    const positioning = {
        // width: '50vh',
        // height: '40vh',
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
    }

    return (
        <Modal
            open={props.isOpen}
            onClose={() => props.setOpen(false)}
            
        >
            <Box sx={positioning} >
                <PatientCoreDataView />
            </Box>

        </Modal>


        // <Popover
        // open={props.isOpen}
        // onClose={() => props.setOpen(false)}
        // transformOrigin={{vertical: 'center', horizontal: 'center'}}
        // anchorPosition={{ top: window.innerHeight / 2, left: window.innerWidth / 2 }}
        // anchorReference="anchorPosition"

        // // onClose={() => props.setAnchorEl(null)}
        // // anchorEl={props.anchorEl}
        // // anchorOrigin={null}
        // >
        //     <Paper sx={{width: '300px', height: '400px'}} >

        //     </Paper>

        // </Popover>
    )

    

}