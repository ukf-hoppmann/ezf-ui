import {
    Box,
  Grid2,
  IconButton,
  List,
  ListItem,
  TextField,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useGetProcessListByPizQuery } from '../../Redux/Api/ProcessManager/ProcessManagerApi';
import { Process } from '../../Redux/Api/Entities/ProcessManagerEntities';
import ProcessComponent from './ProcessComponent';
import { useState } from 'react';

interface HeaderElement {
  headerName: string;
}

export default function ProcessManager() {
  const { data: processListData } = useGetProcessListByPizQuery('12345678');
  const [processId, setProcessId] = useState('');

  const openProcessButtonAction = (processId: string) => {
    setProcessId(processId);
    console.log('Load Process: ' + processId);
  };

  const colHeader: HeaderElement[] = [
    { headerName: 'Process' },
    { headerName: 'Status' },
    { headerName: '' },
  ];

  return (
    <Grid2 container spacing={2} sx={{ background: 'white', height: '100vh' }}>

      <Grid2 size={4} sx={{ border: '1px solid black' }}>
        <List>
          <ListHeader headerList={colHeader} />
          {processListData?.processes.map((element: Process) =>
            createListElement({ element, openProcessButtonAction })
          )}
        </List>
      </Grid2>

      <Grid2 size={8} sx={{ border: '1px solid red' }}>
        <ProcessComponent processId={processId} />

      </Grid2>
    </Grid2>
  );
}

interface ListHeaderProps {
  headerList: HeaderElement[];
}

function ListHeader(props: ListHeaderProps) {
  const { headerList } = props;

  return (
    <ListItem>
      {headerList.map((element) => (
        <TextField
          value={element.headerName}
          key={element.headerName}
          variant='standard'
          slotProps={{
            input: {
              disableUnderline: true,
            },
          }}
        />
      ))}
    </ListItem>
  );
}




interface ListElementProps {
  element: Process;
  openProcessButtonAction: (processId: string) => void;
}

function createListElement(props: ListElementProps) {
  const { element, openProcessButtonAction } = props;

  function prepareTextField(value: string) {
    return (
      <TextField
        value={value}
        variant='standard'
        slotProps={{
          input: {
            readOnly: true,
          },
        }}
      />
    );
  }

  return (
    <ListItem key={element.process_id}>
      {prepareTextField(element.process_name)}
      {prepareTextField(element.process_id)}

      <IconButton onClick={() => openProcessButtonAction(element.process_id)}>
        <VisibilityIcon />
      </IconButton>
    </ListItem>
  );
}
