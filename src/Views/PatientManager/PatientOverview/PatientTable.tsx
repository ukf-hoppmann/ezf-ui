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
  GridReadyEvent,
} from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import postLog from '../../../General/Logging/logger';
import { IPatientCore } from '../../../Redux/Entities/CorePatientEntities';
import { useGetPatientListQuery, useLazyGetPatientListQuery } from '../../../Redux/PatientManager/PatientManagerApi';
import { useGetPatientListWithParametersQuery, useLazyGetPatientListWithParametersQuery, useLazyGetPatientCountWithParametersQuery } from '../../../Redux/PatientManager/PatientManagerApi';
import { setCurPatient } from '../../../Redux/PatientManager/PatientManagerSlice';
import { useAppDispatch } from '../../../Redux/ReduxStore';
import { getAgGridTheme } from '../../../Redux/Styling/Theme';
import { routeInformations } from '../../Basics/Navigation/Routes';
import PatientCoreDataView from './PatientCoreDataView/PatientCoreDataView';
import { createUrlWithParas } from './UrlParameterBuilder'
import { respondToConfirmation } from '../../../Redux/LoggingAndUserinteractions/UserConfirmationModalSlice';
import { create } from '@mui/material/styles/createTransitions';

// const param: IGetRowsParams = {startRow: 0, endRow: 10}



ModuleRegistry.registerModules([AllCommunityModule]);

interface IPatientTableProps {
  setView: (view: React.ReactNode) => void
}

export default function PatientTable(props: IPatientTableProps) {

  // const { data: patientList } = useGetPatientListQuery();
  const [fetchPatientList, { data: lazyPatientList }] = useLazyGetPatientListQuery()
  const [fetchPatientListWithQuery, { data: lazyPatientListWithQuery }] = useLazyGetPatientListWithParametersQuery()
  const [fetchPatientCountWithQuery, { data: lazyPatientCount }] = useLazyGetPatientCountWithParametersQuery()
  const navigate = useNavigate();
  const appDispatch = useAppDispatch();
  const { mode } = useColorScheme();


  const onGridReady = useCallback((params: GridReadyEvent) => {
    const dataSource: IDatasource = {
      rowCount: undefined,
      getRows: (params) => {
        let urlWithParas = createUrlWithParas("patients", params, true);    // enrich function with table name <patients> !!(added from GKO)

        let urlWithParasWithoutRowInfo = createUrlWithParas("patients", params, false)

        console.log("urlWithParas");
        console.log(urlWithParas);
        
        console.log("urlWithParasWithoutRowInfo");
        console.log(urlWithParasWithoutRowInfo);
        

        let totalNumberOfPatients: number

        fetchPatientCountWithQuery(urlWithParasWithoutRowInfo).unwrap().then((response) => {
          totalNumberOfPatients = response
          console.log("HOW MUCH?")
          console.log(totalNumberOfPatients)
          totalNumberOfPatients = 101;
        });

        
        fetchPatientListWithQuery(urlWithParas).unwrap().then((response) => {
          let lastRow = -1;
          if (params.endRow <= totalNumberOfPatients) {
            lastRow = totalNumberOfPatients;
          }
          console.log("lastRow");
          console.log(lastRow);

          console.log("response.length");
          console.log(response.length);

          console.log("params.endRow");
          console.log(params.endRow);



          params.successCallback(response, lastRow);
        });
      },
    };
    params.api.setGridOption("datasource", dataSource);
  }, []);



  const [colDefs] = useState<ColDef<IPatientCore, any>[]>([
    {
      headerName: '',
      cellRenderer: (row: any) => <EditButton setView={props.setView} row={row} setNextPatient={setNextPatient} />,
      resizable: false,
      minWidth: 65,
      maxWidth: 65,
    },
    {
      headerName: 'PIZ', field: 'primary_hospital_id',
      filter: true, filterParams: { buttons: ['apply'] }
    },
    {
      headerName: 'First Name', field: 'first_name',
      filter: true, filterParams: { buttons: ['apply'] }
    },
    {
      headerName: 'Last Name', field: 'last_name',
      filter: true, filterParams: { buttons: ['apply'] }
    },
    {
      headerName: 'Date of Birth', field: 'birth_date',
      filter: true, filterParams: { buttons: ['apply'] }
    },
    {
      headerName: 'Sex', field: 'sex',
      filter: true, filterParams: { buttons: ['apply'] }
    },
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
        theme={getAgGridTheme(mode)}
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


interface IEditButtonProps {
  setView: ((view: React.ReactNode) => void)
  row: any
  setNextPatient: (nextPat: IPatientCore | undefined) => void
}
const EditButton = (props: IEditButtonProps) => {


  const editButtonAction = () => {
    props.setNextPatient(props.row.data);
    props.setView(<PatientCoreDataView setView={props.setView} />)
  }

  return (
    <IconButton
      aria-label='edit button'
      onClick={editButtonAction}
    >
      <Edit />
    </IconButton>
  )

}
