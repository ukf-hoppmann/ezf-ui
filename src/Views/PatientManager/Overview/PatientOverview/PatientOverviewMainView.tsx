import { Divider, Grid, Stack } from "@mui/material";
import React, { ReactNode, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { useGetPatientById } from "../../../../General/Queries/FetchPatient";
import { setCurPatient } from "../../../../Redux/Api/PatientManager/PatientManagerSlice";
import { IPatientCore, newPatientCore } from "../../../../Redux/Entities/CorePatientEntities";
import { IAlertInfo } from "../../../../Redux/Entities/ModalEntities";
import { setAlertMessage } from "../../../../Redux/LoggingAndUserinteractions/UserAlertModalSlice";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import { ISidebarInjections } from "../../../Basics/BasicElements/SidebarLayout/SideBar";
import { PatientCoreDataView } from "./PatientCoreDataView/PatientCoreDataView";
import { PatientOverviewHeader } from "./PatientOverviewHeader";
const PatientTable = React.lazy(() => import('./PatientTable'))


export default function PatientOverviewMainViewOrig ({setHeaderView}: ISidebarInjections) {

    const [rightSideView, setRightSideView] = useState<ReactNode | null>(null)
    const dispatch = useAppDispatch()

    useEffect(() => {
        setHeaderView(<PatientOverviewHeader setRightSideView={setRightSideView} />)
    }, [setHeaderView])




    // TODO: URL Params do not work currently
    // check for new url and adopt query.
    
    // Enable URL search params
    // These search parameters then allow us to open the new patient view with prefilled data
    // This is meant as entry point for external tools
    const {getPatientById} = useGetPatientById()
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
                    await getPatientById(piz).then((fetchedPatient) => {
                        if (fetchedPatient) {
                            newPat = fetchedPatient
                        }
                    })
                }
                // if piz is already used give waring and do not create new patient
                // var newPat: IPatientCore 
                if (! newPat) {
                    newPat = prepareNewPatient({
                        firstName: firstName,
                        lastName: lastName,
                        piz: piz,
                        sex: sex,
                        dob: dob
                    })
                    newPat = prepareNewPatient({ newPatient, firstName, lastName, piz, sex, dob });
                } else {
                    const alertObject: IAlertInfo ={
                        userMessage: `Patient already exists.\n\nA patient with the identifier ${piz} already exists. The existing patient will be opened instead.`,
                        alertType: "warning",
                    }

                    dispatch(setAlertMessage({alertObject}))
                }
                dispatch(setCurPatient({patient: newPat ?? null, isNew: false}))
                setRightSideView(<PatientCoreDataView setView={setRightSideView} />)
            }
        }
        run();
    }, [searchKey])

    



    return (
        <Stack
            sx={{
                justifyContent: 'center'
            }}
            spacing={1}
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
    if (patParams.dob) newPat.date_of_birth = patParams.dob;
    return newPat;
}




interface ILeftSideTableProps {
    sideElement: React.ReactNode
    setRightSideView: (view: ReactNode) => void
}

function LeftSideTable(props: ILeftSideTableProps) {
    return (
        <Grid aria-label="Patient Overview Grid Container" container spacing={2}>
            <Grid size={6}>
                <PatientTable setRightSideView={props.setRightSideView}/>
            </Grid>
            <Grid>
                <Divider orientation="vertical"/>
            </Grid>
            <Grid size='grow'>
                {props.sideElement}
            </Grid>
        </Grid>
    )
}
