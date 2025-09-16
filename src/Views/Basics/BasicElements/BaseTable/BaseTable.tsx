import { Box, useColorScheme } from "@mui/material";
import { AgGridReact } from "ag-grid-react";
import { getAgGridTheme } from "../../../../Redux/Styling/Theme";
import { useCallback, useRef } from "react";
import { GridApi, GridReadyEvent, IDatasource } from "ag-grid-community";
import { TypedLazyQueryTrigger } from "@reduxjs/toolkit/query/react";
import createUrlWithSearchParameters from "./UrlSearchParameterBuilder";



export interface ColDef {
    // mandatory parameters
    headerName: string
    
    // Optional parameters
    field?: string
    valueGetter?: (...args: any[]) =>  void
    cellRenderer?: (...args: any[]) => React.ReactNode
    filter?: boolean
    filterParams?: { 
        buttons: string[] 
    },
    minWidth?: number
    maxWidth?: number
}


interface IBaseTable {
    colDefs: ColDef[]
    fetchRowCountQuery: TypedLazyQueryTrigger<number, any, any>
    fetchRowsWithParamsQuery: TypedLazyQueryTrigger<any, any, any>
    searchPrefix: string
    onRowClicked?: (row: any) => void
    onRowDoubleClicked?: (...args: any[]) => void
    sizingStrategy?: 'fitScreen' | 'fitCell'
}



export default function BaseTable({colDefs, fetchRowCountQuery, fetchRowsWithParamsQuery, onRowClicked, onRowDoubleClicked, searchPrefix, sizingStrategy}: IBaseTable) {
    const { mode } = useColorScheme();


    const onGridReady = useCallback((params: GridReadyEvent) => {
    const dataSource: IDatasource = {
      rowCount: undefined,
      getRows: (params) => {

        let urlWithParams = createUrlWithSearchParameters({
          searchPrefix: searchPrefix,
          filterOnly: false,
          rowParams: params
        })

        let urlWithFilterParamsOnly = createUrlWithSearchParameters({
          searchPrefix,
          filterOnly: true,
          rowParams: params
        })

        // console.log("urlWithParams", urlWithParams);
        // console.log("urlWithParamsWithoutRowInfo", urlWithFilterParamsOnly);


        let totalNumberOfPatients: number | undefined = undefined
        
        fetchRowCountQuery(urlWithFilterParamsOnly).unwrap().then((response) => {
          totalNumberOfPatients = response
          // console.log("Total number of (filtered) patients", totalNumberOfPatients)

          fetchRowsWithParamsQuery(urlWithParams).unwrap().then((response) => {
            // console.log("With unwrap: ", response);
            
            if (totalNumberOfPatients || totalNumberOfPatients === 0) {

              console.log("Fetched Data", response);
              let lastRow = totalNumberOfPatients;
              params.successCallback(response, lastRow);

            }
          });
        });

      },



    };
    params.api.setGridOption("datasource", dataSource);
    ensureFitsIfGap(params.api, sizingStrategy, gridContainerRef.current?.clientWidth ?? undefined);
  }, []);
    


      // Determine ag-Grid auto size strategy from props
    const gridContainerRef = useRef<HTMLDivElement | null>(null);
    const getAutoSizeStrategy = () => {
      // New API via `sizingStrategy` has priority
      if (sizingStrategy === 'fitCell') {
        return { type: 'fitCellContents' as const, skipHeader: false };
      }
      if (sizingStrategy === 'fitScreen') {
        return { type: 'fitGridWidth' as const };
      }
      return { type: 'fitGridWidth' as const };
    };

    // type: "fitGridWidth"
    // type: "fitCellContents"
    return (
        <Box
        ref={gridContainerRef}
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
              // autoSizeStrategy: getAutoSizeStrategy()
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
            onFirstDataRendered={(e) => ensureFitsIfGap(e.api, sizingStrategy, gridContainerRef.current?.clientWidth ?? undefined)}
            onGridSizeChanged={(e) => ensureFitsIfGap(e.api, sizingStrategy, e.clientWidth)}
          />
        </Box>
      );

}




    // If no explicit sizingStrategy is provided, ensure columns fill the grid
    const ensureFitsIfGap = (
      api: GridApi,
      sizingStrategy?: 'fitScreen' | 'fitCell',
      gridWidth?: number
    ) => {
      if (sizingStrategy) return; // nur laufen lassen, wenn Strategie bewusst weggelassen wurde


      // require a measured width from caller
      if (gridWidth == null) return;

      // Get all columns from the GridApi (works in AG Grid v31+)
      const cols = (typeof (api as any).getColumns === 'function')
        ? (api as any).getColumns() || []
        : [];
        // Sum actual widths
      const totalWidth = cols.reduce((sum: number, col: any) => {
        const w = col?.getActualWidth ? col.getActualWidth() : (col?.actualWidth ?? 0);
        return sum + (w || 0);
      }, 0);

      if (totalWidth < gridWidth) {
      const sizeFn = (api as any).sizeColumnsToFit;
      if (typeof sizeFn === 'function') {
        sizeFn.call(api);
      }
      }
    };