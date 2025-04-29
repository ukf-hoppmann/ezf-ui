import { Grid2, Stack } from "@mui/material";
import { ReactNode, useState } from "react";
import PatientOverviewHeader from "./PatientOverviewHeader";
import { PatientTable } from "./PatientTable";




export default function PatientOverviewMainView () {

    const [rightSideView, setRightSideView] = useState<ReactNode | null>(null)

    return (
        <Stack
            spacing={1}
            justifyContent='center'
            sx={{height: '100%', p: 1}}
        >

            <PatientOverviewHeader setRightSideView={setRightSideView}/>

            <Grid2 container spacing={2} sx={{height: '100%'}}>
                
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
        <div style={{height: '100%'}}>
            <Grid2 size={5} sx={{height: '100%'}}>
                <PatientTable />
            </Grid2>
            <Grid2>
                {props.sideElement}
            </Grid2>
        </div>
    )
}


function CenterTable() {
    return (
        <>
            <Grid2 size={3}/>
            <Grid2 size={5} sx={{height: '100%'}}>
                <PatientTable />
            </Grid2>
            <Grid2 size={3}/>
        </>
    )
}