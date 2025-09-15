import { Edit } from "@mui/icons-material";
import { Button } from "@mui/material";
import { useEffect } from "react";
import { ISidebarInjections } from "../../../Basics/BasicElements/SideBar";
import BaseTable from "../../../Basics/BasicElements/BaseTable";
import { useLazyGetPatientCountWithParametersQuery, useLazyGetPatientListWithParametersQuery } from "../../../../Redux/PatientManager/PatientManagerApi";
import ProcessOverviewHeader from "./ProcessOverviewHeader";




export default function ProcessOverviewMainView( {setHeaderView}: ISidebarInjections) {


    const [fetchRowCountQuery] = useLazyGetPatientCountWithParametersQuery()
    const [fetchRowsWithParamsQuery] = useLazyGetPatientListWithParametersQuery()


    useEffect(() => {
        setHeaderView(<ProcessOverviewHeader />)
    }, [setHeaderView])


    return(
        <BaseTable 
            colDefs={getColDefs()}
            fetchRowCountQuery={fetchRowCountQuery}
            fetchRowsWithParamsQuery={fetchRowsWithParamsQuery}
        />
    )



}




const getColDefs = () => {
    return [
        {
        headerName: '',
        field: '',
        cellRenderer: (row: any) => <Button children={<Edit />} />,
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




