/**
 * Main view component for the Process Manager.
 * 
 * This component is responsible for rendering the main layout of the Process Manager,
 * including the process list and the form stepper. It also handles fetching patient data
 * based on the "piz" URL search parameter, which allows external tools to directly access
 * a specific patient by their Patient Identification Number (PIZ).
 * 
 * @param setHeaderView - Function to set the header view, injected via ISidebarInjections.
 * 
 * @remarks
 * - Uses React Router's `useSearchParams` to read the "piz" parameter from the URL.
 * - Fetches patient data using a lazy Redux query and updates the current patient in the Redux store.
 * - Renders the process list and form stepper in a responsive grid layout.
 */
import { Divider, Grid } from "@mui/material";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router";
import { useGetPatientById } from "../../../../General/Queries/FetchPatient";
import { useLazyGetPatientListWithParametersQuery } from "../../../../Redux/Api/PatientManager/PatientManagerApi";
import { setCurPatient } from "../../../../Redux/Api/PatientManager/PatientManagerSlice";
import { RootState, useAppDispatch } from "../../../../Redux/ReduxStore";
import { ISidebarInjections } from "../../../Basics/BasicElements/SidebarLayout/SideBar";
import { FormStepperMainView } from "./FormComponents/FormStepperMainView";
import ProcessList from "./ProcessList";
import ProcessManagerHeader from "./ProcessManagerHeader";
import { MultiOutletProvider } from "../../../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider";


export default function ProcessManagerMainView({setHeaderView}: ISidebarInjections) {

    useEffect(() => {
        setHeaderView(<ProcessManagerHeader />)
    }, [setHeaderView])

    // Enable URL search params
    // These search parameters then allow us to fetch the patient data based on the selected piz.
    // This is meant as entry point for external tools
    const dispatch = useAppDispatch();
    // const [getPatientListWithParameters] = useLazyGetPatientListWithParametersQuery()
    const {getPatientById} = useGetPatientById()
    const curPat = useSelector((state: RootState) => state.patientManager.curPatient)
    

    const [searchParams] = useSearchParams();
    const paramPiz = searchParams.get("piz");



    // ToDo: The piz searchParam does not work currently. Check why?
    useEffect(() => {
        if (paramPiz) {
            getPatientById(paramPiz).then((newPatient) => {
                console.log(newPatient);
                if (newPatient) dispatch(setCurPatient(newPatient))
            })
        //    getPatientById(paramPiz, getPatientListWithParameters).then((newPatient) => {
        //     console.log(newPatient);
            
        //         if (newPatient) {
        //             dispatch(setCurPatient(newPatient));
        //         }
        //     });
        }
    }, [paramPiz])


    
    // Layout for the process manager main view, consisting of a process list on the left and the form stepper on the right
    const ProcessManagerLayout = () => (
        <Grid container spacing={2} aria-label="Process Manager Main View" >

            <Grid size='grow' />
            
            <Grid size={3} aria-label="Process List" >
                <ProcessList />
            </Grid>
            
            <Grid size='grow' />

            <Grid>
                <Divider orientation="vertical" style={{opacity: '0.4'}}/>
            </Grid>

            <Grid size='grow' />

            <Grid size={7} aria-label="Process Forms">
                <MultiOutletProvider>
                    <FormStepperMainView />
                </MultiOutletProvider>
            </Grid>

            <Grid size='grow' />
        </Grid>
    )


    return (
        curPat ?
         <ProcessManagerLayout />
        : null
    )
}