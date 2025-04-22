import { Box, Grid2, Stack } from "@mui/material";
import { useSelector } from "react-redux";
import { RootState } from "../../../Redux/ReduxStore";
import PatientCoreDataView from "../PatientCoreDataView/PatientCoreDataView";
import PatientOverviewHeader from "./PatientOverviewHeader";
import { PatientTable } from "./PatientTable";
import { ReactNode, useState } from "react";




export default function PatientOverviewMainView () {

    // const curPatient = useSelector((state: RootState) => state.patientManager.curPatient)

    const [rightSideView, setRightSideView] = useState<ReactNode | null>(null)




    return (
        <Stack
            spacing={1}
            justifyContent='center'
        >

            <PatientOverviewHeader setRightSideView={setRightSideView}/>

            <Grid2 container spacing={2}>
                
                {rightSideView
                ? <LeftSideTable sideElement={rightSideView}/>
                : <CenterTable />
                
                }



                {/* <Grid2 size={3}/>
                <Grid2 size={5}>
                    <PatientTable />
                </Grid2>
                <Grid2 size={3}/>

                {rightSideView} */}

                {/* {curPatient ? 
                    <Grid2 size={7}>
                        <PatientCoreDataView />
                    </Grid2>
                    :
                    null
                } */}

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
            <Grid2 size={5}>
                <PatientTable />
            </Grid2>
            <Grid2>
                {props.sideElement}
            </Grid2>
        </>
    )
}


function CenterTable() {
    return (
        <>
            <Grid2 size={3}/>
            <Grid2 size={5}>
                <PatientTable />
            </Grid2>
            <Grid2 size={3}/>
        </>
    )
}