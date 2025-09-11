import { Divider, Grid2, Stack } from "@mui/material";
import React, { ReactNode, useEffect, useState } from "react";
import PatientOverviewHeader from "./PatientOverviewHeader";
// import { PatientTable } from "./PatientTable";
const PatientTable = React.lazy(() => import('./PatientTable'))



interface PatientOverviewMainViewProps {
    setHeaderView: (header: ReactNode) => void;
}

export default function PatientOverviewMainView ({setHeaderView}: PatientOverviewMainViewProps) {

    const [rightSideView, setRightSideView] = useState<ReactNode | null>(null)

    useEffect(() => {
        setHeaderView(<PatientOverviewHeader setRightSideView={setRightSideView} />)
    }, [setHeaderView])


    return (
        <Stack
            spacing={1}
            justifyContent='center'
            aria-label="Patient Overview Main View Stack"
        >
            {/* <PatientOverviewHeader setRightSideView={setRightSideView}/> */}
            
            {rightSideView
            ? <LeftSideTable sideElement={rightSideView} setRightSideView={setRightSideView}/>
            : <PatientTable setView={setRightSideView}/>
            }
        </Stack>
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
                <PatientTable setView={props.setRightSideView}/>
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
