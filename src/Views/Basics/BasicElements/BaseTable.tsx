import { Box, useColorScheme } from "@mui/material";
import { AgGridReact } from "ag-grid-react";
import { getAgGridTheme } from "../../../Redux/Styling/Theme";
import { useCallback } from "react";
import { GridReadyEvent, IDatasource } from "ag-grid-community";
import { createUrlWithSearchParameters } from "../../PatientManager/Overview/PatientOverview/UrlParameterBuilder";
import { TypedLazyQueryTrigger } from "@reduxjs/toolkit/query/react";



interface ColDef {
    // mandatory parameters
    headerName: string
    field: string

    // Optional parameters
    cellRenderer?: (...args: any[]) => React.ReactNode
    filter?: boolean
    filterParams?: { 
        buttons: string[] 
    },
    // onRowClicked?: (...args: any[]) => void

}


interface IBaseTable {
    colDefs: ColDef[]
    fetchRowCountQuery: TypedLazyQueryTrigger<number, any, any>
    fetchRowsWithParamsQuery: TypedLazyQueryTrigger<any[], any, any>
    onRowClicked?: (...args: any[]) => void
    onRowDoubleClicked?: (...args: any[]) => void
}


export default function BaseTable(props: IBaseTable) {
    const {colDefs, fetchRowCountQuery, fetchRowsWithParamsQuery, onRowClicked, onRowDoubleClicked} = props
    const { mode } = useColorScheme();


    const onGridReady = useCallback((params: GridReadyEvent) => {
    const dataSource: IDatasource = {
      rowCount: undefined,
      getRows: (params) => {
        let urlWithParams = createUrlWithSearchParameters("patients", params, false);    // enrich function with table name <patients> !!(added from GKO)
        let urlWithFilterParamsOnly = createUrlWithSearchParameters("patients", params, true)

        console.log("urlWithParas");
        console.log(urlWithParams);

        console.log("urlWithParasWithoutRowInfo");
        console.log(urlWithFilterParamsOnly);


        let totalNumberOfPatients: number | undefined = undefined

        // we need the total number of (filtered) entries so the table knows when there are no more 
        // new entries to fetch
        // TODO: only get new number of entries, when filter (or table?) is changed and save
        // that number in state(?)
        fetchRowCountQuery(urlWithFilterParamsOnly).unwrap().then((response) => {
          totalNumberOfPatients = response
          console.log("Total number of (filtered) patients")
          console.log(totalNumberOfPatients)


          fetchRowsWithParamsQuery(urlWithParams).unwrap().then((response) => {
            if (totalNumberOfPatients || totalNumberOfPatients === 0) {

              let lastRow = totalNumberOfPatients;

              console.log("lastRow");
              console.log(lastRow);

              console.log("response.length");
              console.log(response.length);

              console.log("params.endRow");
              console.log(params.endRow);

              params.successCallback(response, lastRow);

            }
          });
        });

      },
    };
    params.api.setGridOption("datasource", dataSource);
  }, []);
    


    return (
        <Box
          aria-label='patient_table'
          sx={{ height: '87vh' }}
          data-ag-theme-mode={mode}
        >
          <AgGridReact
            gridOptions={{
              rowSelection: {
                mode: 'singleRow',
                enableClickSelection: true,
                checkboxes: false,
              },
              autoSizeStrategy: {
                type: 'fitGridWidth'
              }
            }}

            rowModelType='infinite'
            pagination={true}
            embedFullWidthRows={true}
            
            // parameterized opitons
            infiniteInitialRowCount={100}
            cacheBlockSize={100}
            columnDefs={colDefs}
            theme={getAgGridTheme(mode)}
            onGridReady={onGridReady}
            onRowClicked={(value) => {
              if (onRowClicked){
                onRowClicked(value.data)
              }
              
            }}

            onRowDoubleClicked={() => {
              if (onRowDoubleClicked){
                onRowDoubleClicked()
              }
            }}
          />
        </Box>
      );

}




  