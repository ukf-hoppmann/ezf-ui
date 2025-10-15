import { Divider, Grid2, Stack } from "@mui/material";
import React, { ReactNode, useEffect, useMemo, useState } from "react";
import PatientOverviewHeader from "./PatientOverviewHeader";
import { ISidebarInjections } from "../../../Basics/BasicElements/SidebarLayout/SideBar";
import { useSearchParams } from "react-router";
import { IPatientCore, newPatientCore } from "../../../../Redux/Entities/CorePatientEntities";
import PatientCoreDataView from "./PatientCoreDataView/PatientCoreDataView";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import { setCurPatient } from "../../../../Redux/PatientManager/PatientManagerSlice";
import { getPatientById } from "../../../../General/Queries/FetchPatient";
import { useLazyGetPatientListWithParametersQuery } from "../../../../Redux/PatientManager/PatientManagerApi";
import { IAlertInfo } from "../../../../Redux/Entities/ModalEntities";
import { setAlertMessage } from "../../../../Redux/LoggingAndUserinteractions/UserAlertModalSlice";
const PatientTable = React.lazy(() => import('./PatientTable'))


export default function PatientOverviewMainViewOrig ({setHeaderView}: ISidebarInjections) {

    const [rightSideView, setRightSideView] = useState<ReactNode | null>(null)
    const dispatch = useAppDispatch()
    const [fetchPatientListWithQuery] = useLazyGetPatientListWithParametersQuery()

    useEffect(() => {
        setHeaderView(<PatientOverviewHeader setRightSideView={setRightSideView} />)
    }, [setHeaderView])




    // Enable URL search params
    // These search parameters then allow us to open the new patient view with prefilled data
    // This is meant as entry point for external tools
    const [searchParams] = useSearchParams();
    const searchKey = useMemo(() => searchParams.toString(), [searchParams]);
    useEffect(() => {
        const run = async () => {
            const { newPatient, firstName, lastName, piz, sex, dob } = Object.fromEntries(searchParams.entries());
            if (newPatient == "true") {
                var newPat: IPatientCore | undefined = undefined
                if (piz) {
                    // test if piz is already used
                    // if so load patient instead of creating new one
                    await getPatientById(piz, fetchPatientListWithQuery).then((fetchedPatient) => {
                        if (fetchedPatient) {
                            newPat = fetchedPatient
                        }
                    })
                }


                // if piz is already used give waring and do not create new patient
                // var newPat: IPatientCore 
                if (! newPat) {
                    newPat = prepareNewPatient({ newPatient, firstName, lastName, piz, sex, dob });
                } else {
                    const alertObject: IAlertInfo ={
                        userMessage: "Patient already exists",
                        detailedMessage: `A patient with the identifier ${piz} already exists. The existing patient will be opened instead..`,
                        alertType: "warning",
                    }

                    dispatch(setAlertMessage({alertObject}))
                }

                
                
                
                console.log(newPat);
                dispatch(setCurPatient(newPat))
                setRightSideView(<PatientCoreDataView setView={setRightSideView} />)
            }
        }
        run();
    }, [searchKey])

    



    return (
        <Stack
            spacing={1}
            justifyContent='center'
            aria-label="Patient Overview Main View Stack"
        >
            {rightSideView
            ? <LeftSideTable sideElement={rightSideView} setRightSideView={setRightSideView}/>
            : <PatientTable setRightSideView={setRightSideView}/>
            }
        </Stack>
    )
}




interface PatientParams {
    newPatient?: string;
    firstName?: string;
    lastName?: string;
    piz?: string;
    sex?: string;
    dob?: string;
};


function prepareNewPatient(patParams: PatientParams) {
    const newPat = newPatientCore();
    if (patParams.firstName) newPat.first_name = patParams.firstName;
    if (patParams.lastName) newPat.last_name = patParams.lastName;
    if (patParams.piz) newPat.primary_hospital_id = patParams.piz;
    if (patParams.sex && [ "m", "f", "u"].includes(patParams.sex)) newPat.sex = patParams.sex as "m" | "f" | "u";
    if (patParams.dob) newPat.birth_date = patParams.dob;
    return newPat;
}




// prepare modal elements for response if a patient piz is already given
function prepareExistingPatientModalWarning(piz: string) {

    return (
        <>
        
        </>

    )

}





interface ILeftSideTableProps {
    sideElement: React.ReactNode
    setRightSideView: (view: ReactNode) => void
}

function LeftSideTable(props: ILeftSideTableProps) {
    return (
        <Grid2 aria-label="Patient Overview Grid Container" container spacing={2}>
            <Grid2 size={6}>
                <PatientTable setRightSideView={props.setRightSideView}/>
            </Grid2>
            <Grid2>
                <Divider orientation="vertical"/>
            </Grid2>
            <Grid2 size='grow'>
                {props.sideElement}
            </Grid2>
        </Grid2>
    )
}
