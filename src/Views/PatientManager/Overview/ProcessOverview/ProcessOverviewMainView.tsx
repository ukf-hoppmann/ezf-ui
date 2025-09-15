import { Edit } from "@mui/icons-material";
import { Button } from "@mui/material";
import { useEffect } from "react";
import { useLazyGetPatientCountWithParametersQuery, useLazyGetPatientListWithParametersQuery } from "../../../../Redux/PatientManager/PatientManagerApi";
import BaseTable from "../../../Basics/BasicElements/BaseTable/BaseTable";
import { ISidebarInjections } from "../../../Basics/BasicElements/SideBar";
import ProcessOverviewHeader from "./ProcessOverviewHeader";




export default function ProcessOverviewMainView( {setHeaderView}: ISidebarInjections) {


    const [fetchRowCountQuery] = useLazyGetPatientCountWithParametersQuery()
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
            searchPrefix=""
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





// const onGridReady = useCallback((params: GridReadyEvent) => {
//     const dataSource: IDatasource = {
//       rowCount: undefined,
//       getRows: (params) => {

//         let urlWithParams = createUrlWithSearchParameters("patients", params, false);    // enrich function with table name <patients> !!(added from GKO)
//         let urlWithFilterParamsOnly = createUrlWithSearchParameters("patients", params, true)

//         console.log("urlWithParas");
//         console.log(urlWithParams);

//         console.log("urlWithParasWithoutRowInfo");
//         console.log(urlWithFilterParamsOnly);


//         let totalNumberOfPatients: number | undefined = undefined

//         // we need the total number of (filtered) entries so the table knows when there are no more 
//         // new entries to fetch
//         // TODO: only get new number of entries, when filter (or table?) is changed and save
//         // that number in state(?)
//         fetchRowCountQuery(urlWithFilterParamsOnly).unwrap().then((response) => {
//           totalNumberOfPatients = response
//           console.log("Total number of (filtered) patients")
//           console.log(totalNumberOfPatients)


//           fetchRowsWithParamsQuery(urlWithParams).unwrap().then((response) => {
//             if (totalNumberOfPatients || totalNumberOfPatients === 0) {

//               let lastRow = totalNumberOfPatients;

//               console.log("lastRow");
//               console.log(lastRow);

//               console.log("response.length");
//               console.log(response.length);

//               console.log("params.endRow");
//               console.log(params.endRow);

//               params.successCallback(response, lastRow);

//             }
//           });
//         });

//       },
//     };
//     params.api.setGridOption("datasource", dataSource);
//   }, []);