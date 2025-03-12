import { useState } from 'react';
import { useGetPatientListQuery } from '../../../Redux/Api/EzApi';
import { AgGridReact } from 'ag-grid-react';
import {
  AllCommunityModule,
  ColDef,
  ModuleRegistry,
  themeMaterial,
} from 'ag-grid-community';
import { PatientCore } from '../../../Redux/Api/Entities/CorePatientEntities';
import { Box, IconButton } from '@mui/material';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import { useNavigate } from 'react-router';

ModuleRegistry.registerModules([AllCommunityModule]);

export function PatientTable() {
  const { data: patientList } = useGetPatientListQuery();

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
        <Box 
          sx={{ height: '100%', width: '100%'}}
          data-ag-theme-mode="light"  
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
          />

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
