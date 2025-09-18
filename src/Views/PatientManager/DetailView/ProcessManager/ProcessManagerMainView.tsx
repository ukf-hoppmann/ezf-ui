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
import { Divider, Grid2 } from "@mui/material";
import { useEffect } from "react";
import FormStepper from "./FormComponents/FormStepper";
import ProcessList from "./ProcessList";
import ProcessManagerHeader from "./ProcessMangerHeader";
import { IPatientCore } from "../../../../Redux/Entities/CorePatientEntities";
import { RootState, useAppDispatch } from "../../../../Redux/ReduxStore";
import { useSearchParams } from "react-router";
import { useLazyGetPatientListWithParametersQuery } from "../../../../Redux/PatientManager/PatientManagerApi";
import { setCurPatient } from "../../../../Redux/PatientManager/PatientManagerSlice";
import { ISidebarInjections } from "../../../Basics/BasicElements/SidebarLayout/SideBar";
import { useSelector } from "react-redux";


export default function ProcessManagerMainView({setHeaderView}: ISidebarInjections) {

    useEffect(() => {
        setHeaderView(<ProcessManagerHeader />)
    }, [setHeaderView])

     // Enable URL search params
    // These search parameters then allow us to fetch the patient data based on the selected piz.
    // This is meant as entry point for external tools
    const dispatch = useAppDispatch();
    const [fetchPatientListWithQuery] = useLazyGetPatientListWithParametersQuery()
    const curPat = useSelector((state: RootState) => state.patientManager.curPatient)
    

    const [searchParams] = useSearchParams();
    const paramPiz = searchParams.get("piz");

    useEffect(() => {
        if (paramPiz) {
           getPatientById(paramPiz, fetchPatientListWithQuery).then((newPatient) => {
                if (newPatient) {
                    dispatch(setCurPatient(newPatient));
                }
            });
        }
    }, [paramPiz])


    
    if (!curPat) return null

    return (
            <Grid2 container spacing={2} aria-label="Process Manager Main View" >

                <Grid2 size='grow' />
                
                <Grid2 size={3} aria-label="Process List" >
                    <ProcessList />
                </Grid2>
                
                <Grid2 size='grow' />

                <Grid2>
                    <Divider orientation="vertical" style={{opacity: '0.4'}}/>
                </Grid2>

                <Grid2 size='grow' />

                <Grid2 size={7} aria-label="Process Forms" >
                    <FormStepper />
                </Grid2>

                <Grid2 size='grow' />
            </Grid2>

    )
}




/**
 * Fetch a patient by their PIZ (Patient Identification Number).
 * @param piz The PIZ of the patient to fetch.
 * @param fetchPatientListWithQuery The function to call to fetch the patient list.
 * @returns The patient data if found, or undefined.
 */
async function getPatientById(
    piz: string,
    fetchPatientListWithQuery: (queryParams: string) => Promise<any>
) {
    console.log("Now Im in");
    

    // const queryParam = "table=patients&filtercols=[primary_hospital_id]&primary_hospital_id=equals+" + piz
    let queryParam = "table=patients"
    queryParam += "&filtercols=[primary_hospital_id]"
    queryParam += "&primary_hospital_id=equals+" + piz
    
    console.log(queryParam);
    

    const newPat: IPatientCore | undefined = await fetchPatientListWithQuery(queryParam)
        .then(
            (response) => {
                console.log(response);
                
                if (response.data && response.data.length > 0) {
                    return response.data[0];
                }
            }
        )

    return newPat;
}