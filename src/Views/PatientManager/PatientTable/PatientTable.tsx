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

import { useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import {
  AllCommunityModule,
  ColDef,
  ModuleRegistry,
} from 'ag-grid-community';
import { Box, useColorScheme, useTheme } from '@mui/material';
import { useNavigate } from 'react-router';
import { useSelector } from 'react-redux';
import { useGetPatientListQuery } from '../../../Redux/PatientManager/PatientManagerApi';
import { PatientCore } from '../../../Redux/Entities/CorePatientEntities';
import { RootState } from '../../../Redux/ReduxStore';
import { useAppDispatch } from '../../../Redux/General/GetSelectors';
import { extractPizFromPatientCore } from '../../../General/Helper/HelperFunctions';
import { setCurPatient } from '../../../Redux/PatientManager/PatientManagerSlice';
import { routeInformations } from '../../Basics/Routes/Routes';
import { getAgGridTheme } from '../../../Redux/Styling/Theme';

ModuleRegistry.registerModules([AllCommunityModule]);

export function PatientTable() {
  const { data: patientList } = useGetPatientListQuery();
  const colorTheme = useSelector((state: RootState) => state.theme.colorTheme);
  const navigate = useNavigate();
  const appDispatch = useAppDispatch();
  const { mode, setMode } = useColorScheme();

  const [colDefs] = useState<ColDef<PatientCore, any>[]>([
    // { headerName: '', cellRenderer: createProcessTrackerButton(), width: 100 },
    // { headerName: 'New', cellRenderer: createSaveNewPatientButton, width: 100 },
    // { headerName: '', cellRenderer: withoutVisible, filter: false },
    {
      headerName: 'PIZ',
      valueGetter: (param) => extractPizFromPatientCore(param.data),
      filter: true,
    },
    { headerName: 'First Name', field: 'first_name', filter: true },
    { headerName: 'Last Name', field: 'last_name', filter: true },
    { headerName: 'Sex', field: 'sex', filter: true },
  ]);

  return (
    <Box sx={{ height: '100vh' }}>
      <Box
        sx={{ height: '100%', width: '100%' }}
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
          embedFullWidthRows={true}
          rowData={patientList}
          columnDefs={colDefs}
          theme={getAgGridTheme()}
          onRowClicked={(value) => {
            let curPat = value.data;
            curPat ? appDispatch(setCurPatient(curPat)) : '';
          }}
          onRowDoubleClicked={() => {
            navigate('/' + routeInformations.singlePatient.path);

          }
          }
        />
      </Box>
    </Box>
  );
}