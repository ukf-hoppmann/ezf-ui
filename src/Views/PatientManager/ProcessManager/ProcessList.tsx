import {
  Button,
  Grid2,
  Stack,
} from '@mui/material';
import { useGetProcessListByPizQuery } from '../../../Redux/ProcessManager/ProcessManagerApi';
import { useSelector } from 'react-redux';
import { RootState } from '../../../Redux/ReduxStore';
import { Process } from '../../../Redux/Entities/ProcessManagerEntities';


interface ProcessListPorps {
  setProcessId: (id: string) => void
}

export default function ProcessList(props: ProcessListPorps) {
  const {setProcessId} = props

  const curPiz = useSelector((state: RootState) => state.patientManager.curPiz)

  const { data: processListData } = useGetProcessListByPizQuery(curPiz);
  


  return (

    <Stack spacing={2}>
      {processListData?.processes.map((element: Process) => 
        createListElement({element, setProcessId})
      )}
    </Stack>
  );
}


interface ListElementProps {
  element: Process;
  setProcessId: (id: string) => void
}

function createListElement(props: ListElementProps) {
  const {element, setProcessId} = props

  return(

        <Button
          key={element.process_id}
          size='small'
          variant='text'
          onClick={() => {
            setProcessId(element.process_id);
          }}
        >
          <Grid2 container>
            <Grid2 size={6}>
              {element.process_name}
            </Grid2>
            <Grid2 size={6}>
              {element.process_id}
            </Grid2>
          </Grid2>
        </Button>
  )

}
