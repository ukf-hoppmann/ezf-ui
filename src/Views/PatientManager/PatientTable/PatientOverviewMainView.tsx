import { Divider, Grid2, Stack } from "@mui/material";
import { ReactNode, useState } from "react";
import PatientOverviewHeader from "./PatientOverviewHeader";
import { PatientTable } from "./PatientTable";




export default function PatientOverviewMainView () {

    const [rightSideView, setRightSideView] = useState<ReactNode | null>(null)

    return (
        <Stack
            spacing={1}
            justifyContent='center'
            aria-label="Patient Overview Main View Stack"
        >
            <PatientOverviewHeader setRightSideView={setRightSideView}/>

            <Grid2 aria-label="Patient Overview Grid Container" container spacing={2}>
                {rightSideView
                ? <LeftSideTable sideElement={rightSideView}/>
                : <CenterTable />
                }
            </Grid2>
        
        </Stack>
    )
}



interface ILeftSideTableProps {
    sideElement: React.ReactNode
}

function LeftSideTable(props: ILeftSideTableProps) {
    return (
        <>
            <Grid2 size={6}>
                <PatientTable />
            </Grid2>
            <Grid2>
                <Divider orientation="vertical"/>
            </Grid2>
            <Grid2 size='grow'>
                {props.sideElement}
            </Grid2>
        </>
    )
}


function CenterTable() {
    return (
        <>
            <Grid2 size='grow'/>
            <Grid2 size={5}>
                <PatientTable />
            </Grid2>
            <Grid2 size='grow'/>
        </>
    )
}