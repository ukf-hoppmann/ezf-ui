import {
  Button,
  Grid2,
  Popover,
  Stack,
} from '@mui/material';
import { useGetProcessListByPizQuery, useLazyGetProcessTemplateListQuery } from '../../../Redux/ProcessManager/ProcessManagerApi';
import { useSelector } from 'react-redux';
import { RootState } from '../../../Redux/ReduxStore';
import { Process } from '../../../Redux/Entities/ProcessManagerEntities';
import { AddCircle } from '@mui/icons-material';
import React, { useState } from 'react';


interface ProcessListPorps {
  setProcessId: (id: string) => void
}

export default function ProcessList(props: ProcessListPorps) {
  const {setProcessId} = props

  const curPiz = useSelector((state: RootState) => state.patientManager.curPiz)

  const { data: processListData } = useGetProcessListByPizQuery(curPiz);
  
  
  
  // Popover hooks
  const [ fetchtemplateList, { data: templateList } ] = useLazyGetProcessTemplateListQuery();
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const isOpen = Boolean(anchorEl);
  const handleNewProcessClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
    fetchtemplateList()
  }



  return (

    <Stack spacing={2}>
      {processListData?.processes.map((element: Process) => 
        createListElement({element, setProcessId})
      )}
      
      <Button 
        variant='contained'
        onClick={handleNewProcessClick}
        startIcon={<AddCircle />}
      >
            New Process
      </Button>

      <TemplatePopover 
        templateList={templateList}
        isOpen={isOpen}
        setAnchorEl={setAnchorEl}
        anchorEl={anchorEl}
        setProcessId={setProcessId}
      />

    </Stack>
  );
}




interface TemplatePopoverProps {
  templateList: Process[] | undefined
  isOpen: boolean,
  setAnchorEl: (event: HTMLButtonElement | null) => void;
  anchorEl: HTMLButtonElement | null;
  setProcessId: ((id: string) => void)
}

function TemplatePopover(props: TemplatePopoverProps) {

  return (
    <Popover
    open={props.isOpen}
    onClose={() => props.setAnchorEl(null)}
    anchorEl={props.anchorEl}
    // anchorReference="none"

    // sx={{
    //     display: 'flex',
    //     justifyContent: 'center',
    //     alignItems: 'center',
    // }}

    anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'left',
    }}

    >
      <Stack spacing={2}>
      {(props.templateList ?? []).map((element: Process) => {
        return(
          <Button
            key={element.process_id}
            size='small'
            variant='text'
            onClick={() => {
              props.setAnchorEl(null)
              props.setProcessId(element.process_id)
            }}
          >
            {element.process_name}
          </Button>
        )
      })}
      </Stack>
    </Popover>
  )

}






interface ListElementProps {
  element: Process;
  setProcessId: ((id: string) => void)
}

function createListElement(props: ListElementProps) {
  const {element, setProcessId} = props
  console.log(element)

  return(

        <Button
          key={element.process_id}
          size='small'
          variant='text'
          onClick={() => setProcessId(element.process_id)}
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

