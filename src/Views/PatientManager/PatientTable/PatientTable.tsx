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
  ModuleRegistry
} from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { IPatientCore } from '../../../Redux/Entities/CorePatientEntities';
import { useAppDispatch } from '../../../Redux/ReduxStore';
import { useGetPatientListQuery } from '../../../Redux/PatientManager/PatientManagerApi';
import { setCurPatient } from '../../../Redux/PatientManager/PatientManagerSlice';
import { getAgGridTheme } from '../../../Redux/Styling/Theme';
import { routeInformations } from '../../Basics/Navigation/Routes';
import PatientCoreDataView from '../PatientCoreDataView/PatientCoreDataView';




ModuleRegistry.registerModules([AllCommunityModule]);

interface IPatientTableProps{
  setView: (view: React.ReactNode) => void
}
export default function PatientTable(props: IPatientTableProps) {
  const { data: patientList } = useGetPatientListQuery();
  const navigate = useNavigate();
  const appDispatch = useAppDispatch();
  const { mode } = useColorScheme();


  const [colDefs] = useState<ColDef<IPatientCore, any>[]>([
    {
      headerName: '',
      cellRenderer: (row: any) => <EditButton setView={props.setView} row={row} setNextPatient={setNextPatient} />,
      resizable: false,
      minWidth: 65,
      maxWidth: 65,
    },
    {
      headerName: 'PIZ', field: 'primary_hospital_id', filter: true},
    { headerName: 'First Name', field: 'first_name', filter: true },
    { headerName: 'Last Name', field: 'last_name', filter: true },
    { headerName: 'Date of Birth', field: 'birth_date', filter: true },
    { headerName: 'Sex', field: 'sex', filter: true },
  ]);

  const setNextPatient = (nextPat: IPatientCore | undefined) => {
    nextPat ? appDispatch(setCurPatient(nextPat)) : '';
  }

  return (
    <Box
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
          embedFullWidthRows={true}
          rowData={patientList}
          columnDefs={colDefs}
          theme={getAgGridTheme()}
          pagination={true}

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
 
  
  

  return(
    <IconButton
      onClick={(element) => {
        props.setNextPatient(props.row.data);
        props.setView(<PatientCoreDataView setView={props.setView} />)
      }}
    >
      <Edit />
    </IconButton>
  )

}
