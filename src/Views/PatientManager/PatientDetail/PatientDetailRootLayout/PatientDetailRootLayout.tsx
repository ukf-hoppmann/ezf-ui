import { Divider, Grid2, Stack } from "@mui/material";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router";
import { IPatientCore } from "../../../../Redux/Entities/CorePatientEntities";
import { useLazyGetPatientListWithParametersQuery } from "../../../../Redux/PatientManager/PatientManagerApi";
import { setCurPatient } from "../../../../Redux/PatientManager/PatientManagerSlice";
import { RootState, useAppDispatch } from "../../../../Redux/ReduxStore";
import OverviewHeader from "./PatientDetailOverviewHeader/OverviewHeader";
import SideBar, { ElementToRender } from "../../../Basics/BasicElements/SideBar";
import ProcessManagerMainView from "../ProcessManager/ProcessManagerMainView";
import AccountTreeIcon from '@mui/icons-material/AccountTree';



/**
 * The `PatientManagerRootLayout` component serves as the root layout for the Patient Manager view.
 * It organizes the layout into three main sections using a grid system:
 * 
 * 1. **Header Section**: Displays the `OverviewHeader` component and a divider.
 * 2. **Sidebar Section**: Contains the `SideBar` component, which allows users to set the current view.
 * 3. **Main Content Section**: Dynamically renders the content of the current view if a patient (`curPiz`) is selected.
 * 
 * The component leverages the `useSelector` hook to retrieve the current patient (`curPiz`) from the Redux store
 * and uses the `useState` hook to manage the currently selected view.
 * 
 * @returns A JSX element representing the layout of the Patient Manager view.
 */
export default function PatientManagerRootLayout() {

    const [currentView, setCurrentView] = useState<React.ReactNode>()
    const curPatient = useSelector((state: RootState) => state.patientManager.curPatient)
    // const [fetchPatientList] = useLazyGetPatientListQuery()
      const [fetchPatientListWithQuery] = useLazyGetPatientListWithParametersQuery()
    
    const dispatch = useAppDispatch();

    // enables search parameters in the URL
    // These search parameters then allow us to fetch the patient data based on the selected piz.
    // This is meant as entry point for external tools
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


    return (
        <Stack spacing={1} arial-label="Patient Manager Root Layout">

            <OverviewHeader />

            <Grid2 
                container 
                spacing={1}
            >
                <Grid2 size={2}
                >
                    <SideBar
                        setCurrentView={setCurrentView}
                        currentView={currentView}
                        elementsToRender={elementsToRender()}
                    />

                </Grid2>
                <Grid2 size={0.01}>
                    <Divider orientation="vertical" />
                </Grid2>


                <Grid2 size='grow' 
                >
                    { curPatient?.primary_hospital_id ? currentView : null }
                </Grid2>

            </Grid2>

        </Stack>

    )


}



// collection of all elements for the sidebar
const elementsToRender = () => {
     const elementList: ElementToRender[] = [
        // { itemText: "Patient Info", icon: Person, component: PatientCoreDataView},
        { itemText: "Process Manager", icon: AccountTreeIcon, component: ProcessManagerMainView},
    ];
    return elementList;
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

    const queryParam = "table=patients&filtercols=[primary_hospital_id]&primary_hospital_id=equals+" + piz
    const queryEncoded = encodeURIComponent(queryParam)

    const newPat: IPatientCore | undefined = await fetchPatientListWithQuery("?query=" + queryEncoded)
        .then(
            (response) => {
                if (response.data && response.data.length > 0) {
                    return response.data[0];
                }
            }
        )

    return newPat;
}