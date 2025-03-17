import { useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import {
  AllCommunityModule,
  ColDef,
  ModuleRegistry,
  themeMaterial,
} from 'ag-grid-community';
import { Box, IconButton } from '@mui/material';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import { useNavigate } from 'react-router';
import { useSelector } from 'react-redux';
import { useGetPatientListQuery } from '../../../Redux/PatientManager/PatientManagerApi';
import { PatientCore } from '../../../Redux/Entities/CorePatientEntities';
import { RootState } from '../../../Redux/ReduxStore';

ModuleRegistry.registerModules([AllCommunityModule]);

export function PatientTable() {
  const { data: patientList } = useGetPatientListQuery();
  const colorTheme = useSelector((state: RootState) => state.theme.colorTheme);
  const navigate = useNavigate()

  function extractPiz(param: PatientCore | undefined) {
    if (param == null) return undefined;

    const val = param.identifiers.map((element) => {
      if (element.type === 'piz') return element.value;
    });
    return val[0];
  }

  const [colDefs] = useState<ColDef<PatientCore, any>[]>([
    { headerName: '', cellRenderer: createProcessTrackerButton(), width: 100 },
    {
      headerName: 'PIZ',
      valueGetter: (param) => extractPiz(param.data),
      filter: true,
    },
    { headerName: 'First Name', field: 'first_name', filter: true },
    { headerName: 'Last Name', field: 'last_name', filter: true },
    { headerName: 'Sex', field: 'sex', filter: true },
  ]);


  return (
    <Box sx={{height: '100vh'}}>
        <Box 
          sx={{ height: '100%', width: '100%'}}
          data-ag-theme-mode={colorTheme}  
        >
          <AgGridReact
            gridOptions={{
              rowSelection: {
                mode: 'singleRow',
                enableClickSelection: true,
                checkboxes: false,
              }
            }}
            embedFullWidthRows={true}
            rowData={patientList}
            columnDefs={colDefs}
            theme={themeMaterial}
            onRowDoubleClicked={() => navigate('/ProcessManager')}
          />

        </Box>
    </Box>
  );
}

function createProcessTrackerButton() {
  const navigate = useNavigate()

  const buttonActionHandle = () => {
      navigate('/ProcessManager')
    // console.log('Jump to next');
  };

  const processTrackerButton = () => {
    return (
      <IconButton onClick={buttonActionHandle}>
        <AccountTreeIcon />
      </IconButton>
    );
  };

  return processTrackerButton;
}
