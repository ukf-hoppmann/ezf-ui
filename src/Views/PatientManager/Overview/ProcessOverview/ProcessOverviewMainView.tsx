import { Edit } from "@mui/icons-material";
import { Button } from "@mui/material";
import { useEffect } from "react";
import { useLazyGetPatientListByProcessRowCountQuery, useLazyGetPatientListWithParametersQuery } from "../../../../Redux/PatientManager/PatientManagerApi";
import BaseTable from "../../../Basics/BasicElements/BaseTable/BaseTable";
import { ISidebarInjections } from "../../../Basics/BasicElements/SideBar";
import ProcessOverviewHeader from "./ProcessOverviewHeader";




export default function ProcessOverviewMainView( {setHeaderView}: ISidebarInjections) {


    const [fetchRowCountQuery] = useLazyGetPatientListByProcessRowCountQuery()
    const [fetchRowsWithParamsQuery] = useLazyGetPatientListWithParametersQuery()

    // const []



    useEffect(() => {
        setHeaderView(<ProcessOverviewHeader />)
    }, [setHeaderView])


    return(
        <BaseTable 
            colDefs={getColDefs()}
            fetchRowCountQuery={fetchRowCountQuery}
            fetchRowsWithParamsQuery={fetchRowsWithParamsQuery}
            searchPrefix="pid=579a4f19-f100-4ebf-8ef4-12e14096f70c"
        />
    )



}




const getColDefs = () => {
    return [
        {
        headerName: '',
        field: '',
        cellRenderer: () => <Button children={<Edit />} />,
        resizable: false,
        minWidth: 65,
        maxWidth: 65,
        },
        {
        headerName: 'PIZ', field: 'primary_hospital_id',
        filter: true, filterParams: { buttons: ['apply', 'reset'] }
        },
        {
        headerName: 'First Name', field: 'first_name',
        filter: true, filterParams: { buttons: ['apply', 'reset' ] }
        },
        {
        headerName: 'Last Name', field: 'last_name',
        filter: true, filterParams: { buttons: ['apply', 'reset'] }
        },
        {
        headerName: 'Date of Birth', field: 'birth_date',
        filter: true, filterParams: { buttons: ['apply', 'reset'] }
        },
        {
        headerName: 'Sex', field: 'sex',
        filter: true, filterParams: { buttons: ['apply', 'reset'] }
        },
        {
        headerName: 'Random', field: 'sex',
        filter: true, filterParams: { buttons: ['apply', 'reset'] }
        },
    ]
}
