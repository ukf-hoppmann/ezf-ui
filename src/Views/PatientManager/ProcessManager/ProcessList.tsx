import {
  Button,
  Grid2,
  Popover,
  Stack,
} from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from '../../../Redux/ReduxStore';
import { Process } from '../../../Redux/Entities/ProcessManagerEntities';
import { AddCircle } from '@mui/icons-material';
import React, { useEffect, useState } from 'react';
import { selectCurPiz, setCurProcess } from '../../../Redux/PatientManager/PatientManagerSlice';
import { useAppDispatch } from '../../../Redux/General/GetSelectors';
import { useGetProcessListByPizQuery, useLazyGetProcessTemplateListQuery } from '../../../Redux/PatientManager/PatientManagerApi';


export default function ProcessList() {

  const curPatient = useSelector((state: RootState) => state.patientManager.curPatient)
  const curPiz = useSelector(selectCurPiz)
  const dispatch = useAppDispatch()
  const setCurrentProcess = (curProcess: Process) => dispatch(setCurProcess(curProcess))

  const { data: processListData } = useGetProcessListByPizQuery(curPiz ?? "", {skip: curPatient === null});


  const curProcessss = useSelector((state: RootState) => state.patientManager.curProcess)
  useEffect(() => {
      console.log(curProcessss)
  }, [curProcessss])
  
  
  
  // Popover hooks
  const [ fetchTemplateList, { data: templateList } ] = useLazyGetProcessTemplateListQuery();
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const isOpen = Boolean(anchorEl);
  const handleNewProcessClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
    fetchTemplateList()
  }



  return (

    <Stack spacing={2}>

      <Button 
        variant='contained'
        onClick={handleNewProcessClick}
        startIcon={<AddCircle />}
      >
            New Process
      </Button>


      {processListData?.processes.map((element: Process) => 
        createListElement({element, setCurrentProcess})
      )}
      
     

      <TemplatePopover 
        templateList={templateList}
        isOpen={isOpen}
        setAnchorEl={setAnchorEl}
        anchorEl={anchorEl}
        setCurrentProcess={setCurrentProcess}
      />

    </Stack>
  );
}




interface TemplatePopoverProps {
  templateList: Process[] | undefined
  isOpen: boolean,
  setAnchorEl: (event: HTMLButtonElement | null) => void;
  anchorEl: HTMLButtonElement | null;
  setCurrentProcess: (curProcess: Process) => void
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
              // props.setCurProcess(element)
              props.setCurrentProcess(element)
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
  setCurrentProcess: (curProcess: Process) => void
}

function createListElement(props: ListElementProps) {

  return(

        <Button
          key={props.element.process_id}
          size='small'
          variant='text'
          onClick={() => {
            props.setCurrentProcess(props.element)
          }}
          
        >
          <Grid2 container>
            <Grid2 size={6}>
              {props.element.process_name}
            </Grid2>
            <Grid2 size={6}>
              {props.element.process_id}
            </Grid2>
          </Grid2>
        </Button>
  )

}

