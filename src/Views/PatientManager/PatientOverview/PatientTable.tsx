/**
 * The `PatientTable` component renders a table of patient data using the `ag-grid-react` library.
 * It fetches the patient list from the Redux store using the `useGetPatientListQuery` hook and displays
 * the data in a grid format. The table includes columns for PIZ, first name, last name, and sex.
 *
 * The component also handles row click and double-click events:
 * - On row click, it dispatches an action to set the current PIZ in the Redux store.
 * - On row double-click, it navigates to the patient manager route.
 *
 * The table's appearance is controlled by the current color theme from the Redux store.
 *
 * @component
 * @example
 * return (
 *   <PatientTable />
 * )
 *
 * @returns {JSX.Element} The rendered patient table component.
 */

import { Edit } from '@mui/icons-material';
import { Box, IconButton, useColorScheme } from '@mui/material';
import {
  AllCommunityModule,
  ColDef,
  ModuleRegistry,
  IDatasource,
  IGetRowsParams,
  GridReadyEvent
} from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import postLog from '../../../General/Logging/logger';
import { IPatientCore } from '../../../Redux/Entities/CorePatientEntities';
import { useGetPatientListQuery, useLazyGetPatientListQuery } from '../../../Redux/PatientManager/PatientManagerApi';
import { setCurPatient } from '../../../Redux/PatientManager/PatientManagerSlice';
import { useAppDispatch } from '../../../Redux/ReduxStore';
import { getAgGridTheme } from '../../../Redux/Styling/Theme';
import { routeInformations } from '../../Basics/Navigation/Routes';
import PatientCoreDataView from './PatientCoreDataView/PatientCoreDataView';

// const param: IGetRowsParams = {startRow: 0, endRow: 10}



ModuleRegistry.registerModules([AllCommunityModule]);

interface IPatientTableProps{
  setView: (view: React.ReactNode) => void
}

export default function PatientTable(props: IPatientTableProps) {
  
  // const { data: patientList } = useGetPatientListQuery();
  const [fetchPatientList, {data: lazyPatientList}] = useLazyGetPatientListQuery()
  


  console.log("patientList")
  // console.log(patientList)

  const navigate = useNavigate();
  const appDispatch = useAppDispatch();
  const { mode } = useColorScheme();


  const dataSource: IDatasource = {
  getRows: (param: IGetRowsParams) => {
    console.log("Humene " + param.startRow + " ich check hier ein biscshen mehr" + " " + param.endRow + " hä warum geht des??")

    console.log("param.filterModel")
    console.log(param.filterModel)
    
    fetchPatientList().unwrap().then((response) => {
      console.log("Hi Im here")
      console.log(response)

      const patientSlice = response?.slice(param.startRow, param.endRow)
      console.log("patientSlice")
      console.log(patientSlice)

      if (patientSlice){
        let lastRow = -1;
        console.log("patientSlice?.length")
        console.log(response?.length)
        console.log("param.endRow")
        console.log(param.endRow)
        
        if (response?.length && response?.length <= param.endRow) {
          lastRow = response?.length
        }
        //param.successCallback(patientSlice, lastRow) 
      }
      else{ 
        console.log("Fails")
        
      }
    }
    );
  }
}
  const onGridReady = useCallback((params: GridReadyEvent) => {
    fetchPatientList().unwrap().then((response) => {
        const dataSource: IDatasource = {
          rowCount: undefined,
          getRows: (params) => {
            console.log(
              "asking for " + params.startRow + " to " + params.endRow,
            );
            console.log(params)
            console.log(params)
            // At this point in your code, you would call the server.
            // To make the demo look real, wait for 500ms before returning
            setTimeout(function () {
              // take a slice of the total rows
              const rowsThisPage = response.slice(params.startRow, params.endRow);
              // if on or after the last page, work out the last row.
              let lastRow = -1;
              if (response.length <= params.endRow) {
                lastRow = response.length;
              }
              // call the success callback
              params.successCallback(rowsThisPage, lastRow);
            }, 500);
          },
        };
        params.api.setGridOption("datasource", dataSource);
 });
  }, []);


  // useEffect(() => {
  //   if(lazyPatientList != null){
  //     console.log("lazyPatientList")
  //     console.log(lazyPatientList)
      
  //   }
  // },[lazyPatientList])

  
  const [colDefs] = useState<ColDef<IPatientCore, any>[]>([
    {
      headerName: '',
      cellRenderer: (row: any) => <EditButton setView={props.setView} row={row} setNextPatient={setNextPatient} />,
      resizable: false,
      minWidth: 65,
      maxWidth: 65,
    },
    { headerName: 'PIZ', field: 'primary_hospital_id', filter: true},
    { headerName: 'First Name', field: 'first_name', filter: true },
    { headerName: 'Last Name', field: 'last_name', filter: true },
    { headerName: 'Date of Birth', field: 'birth_date', filter: true },
    { headerName: 'Sex', field: 'sex', filter: true },
  ]);

  const setNextPatient = (nextPat: IPatientCore | undefined) => {
    postLog({
    logLevel: "debug",
    screen: true,
    logInfo: {
      aria_label: "patient_table",
      message: "Changing patient.",
    }

  })
    nextPat ? appDispatch(setCurPatient(nextPat)) : '';
  }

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
          infiniteInitialRowCount={20}
          cacheBlockSize={20}
          // rowData={patientList}
          embedFullWidthRows={true}
          columnDefs={colDefs}
          theme={getAgGridTheme()}
          pagination={true}
          onGridReady={onGridReady}
          onRowClicked={(value) => {
            setNextPatient(value.data);
            props.setView(null)
          }}

          onRowDoubleClicked={() => {
            navigate('/' + routeInformations.singlePatient.path);
          }}
        />
    </Box>
  );
}


interface IEditButtonProps{
  setView: ((view: React.ReactNode) => void)
  row: any
  setNextPatient: (nextPat: IPatientCore | undefined) => void
}
const EditButton = (props: IEditButtonProps) => {
 
  
  const editButtonAction = () => {
    props.setNextPatient(props.row.data);
    props.setView(<PatientCoreDataView setView={props.setView} />)
  }

  return(
    <IconButton
      aria-label='edit button'
      onClick={editButtonAction}
    >
      <Edit />
    </IconButton>
  )

}
