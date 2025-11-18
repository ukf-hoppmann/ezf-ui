import { Box, useColorScheme } from "@mui/material";
import { TypedLazyQueryTrigger } from "@reduxjs/toolkit/query/react";
import { GridApi, GridReadyEvent, IDatasource } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import { useCallback, useRef } from "react";
import { getAgGridTheme } from "../../../../Redux/Styling/Theme";
import { createFilterJSON } from "./JsonFilterBuilder";
import { useSelector } from "react-redux";
import { RootState } from "../../../../Redux/ReduxStore";


export interface ColDef {
    // mandatory parameters
    headerName: string
    colId: string
    // Optional parameters
    field?: string
    context?: string
    valueGetter?: (...args: any[]) =>  void
    valueFormatter?: (...args: any[]) => string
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

    const curPatient = useSelector((state: RootState) => state.patientManager.curPatient )


    const onGridReady = useCallback((params: GridReadyEvent) => {
    const dataSource: IDatasource = {
      rowCount: undefined,
      getRows: (params) => {

         const urlWithJsonFilter = createFilterJSON({
          searchPrefix: searchPrefix,
          filterOnly: false,
          rowParams: params,
          colDefs: colDefs
        });

        let totalNumberOfPatients: number | undefined = undefined
        
        fetchRowCountQuery(urlWithJsonFilter).unwrap().then((response) => {
          totalNumberOfPatients = response
          fetchRowsWithParamsQuery(urlWithJsonFilter).unwrap().then((response) => {

            if (totalNumberOfPatients || totalNumberOfPatients === 0) {
              let lastRow = totalNumberOfPatients;
              params.successCallback(response, lastRow);
            }

          });
        });

      },
    };
    // params.api.getDisplayedRowAtIndex(0)?.setSelected(true)
    params.api.setGridOption("datasource", dataSource);
    ensureFitsIfGap(params.api, sizingStrategy, gridContainerRef.current?.clientWidth ?? undefined);
  }, []);
    


      // Determine ag-Grid auto size strategy from props
    const gridContainerRef = useRef<HTMLDivElement | null>(null);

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
            }}

            rowModelType='infinite'
            pagination={true}
            embedFullWidthRows={true}
            
            // enables text selection wich then enables copying the highlighted data
            enableCellTextSelection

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