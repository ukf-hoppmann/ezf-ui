import {
  Button,
  Grid2,
  Paper,
  Popover,
  Stack,
} from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from '../../../Redux/ReduxStore';
import { Process } from '../../../Redux/Entities/ProcessManagerEntities';
import { AddCircle } from '@mui/icons-material';
import React, { useState } from 'react';
import { setCurProcess } from '../../../Redux/PatientManager/PatientManagerSlice';
import { useAppDispatch } from '../../../Redux/General/GetSelectors';
import { useGetProcessListByPatientIdQuery, useLazyGetTemplateProcessListQuery } from '../../../Redux/PatientManager/PatientManagerApi';


interface ProcessListProps{
  setIsNewProcess: (isNew: boolean) => void
}

export default function ProcessList(props: ProcessListProps) {

  const curPatient = useSelector((state: RootState) => state.patientManager.curPatient)
  const curProcess = useSelector((state: RootState) => state.patientManager.curProcess)
  const dispatch = useAppDispatch()
  const setCurrentProcess = (selectedProcess: Process) => {
    if (selectedProcess.process_id != curProcess?.process_id){
      dispatch(setCurProcess(selectedProcess))
    }
    
  }

  const { data: processListData } = useGetProcessListByPatientIdQuery(curPatient?.id ?? "", {skip: curPatient == null});
  
  // Popover hooks
  const [ fetchTemplateList, { data: templateList } ] = useLazyGetTemplateProcessListQuery();
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const isOpen = Boolean(anchorEl);
  const handleNewProcessClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
    fetchTemplateList()
  }
  const [activeButtonId, setActiveButtonId] = useState("")

  return (

    <Stack spacing={2}>

      <Button 
        variant='contained'
        onClick={handleNewProcessClick}
        startIcon={<AddCircle />}
      >
            New Process
      </Button>


      {processListData?.map((element: Process) => 
          <ListElement
            key={element.process_id}
            element={element}
            setCurrentProcess={setCurrentProcess}
            setIsNewProcess={props.setIsNewProcess}
            setActiveButtonId={setActiveButtonId}
            activeButtonId={activeButtonId}
          />
        // createListElement({element, setCurrentProcess, setIsNewProcess: props.setIsNewProcess, setActiveButtonId, activeButtonId})
      )}
      
     

      <TemplatePopover 
        templateList={templateList}
        isOpen={isOpen}
        setAnchorEl={setAnchorEl}
        anchorEl={anchorEl}
        setCurrentProcess={setCurrentProcess}
        setIsNewProcess={props.setIsNewProcess}
        setActiveButtonId={setActiveButtonId}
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
  setIsNewProcess: (isNew: boolean) => void
  setActiveButtonId: (id: string) => void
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
            onClick={(event) => {
              props.setAnchorEl(null)
              props.setIsNewProcess(true)
              props.setCurrentProcess(element)
              props.setActiveButtonId(event.currentTarget.id)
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
  setIsNewProcess: (isNew: boolean) => void
  setActiveButtonId: (id: string) => void
  activeButtonId: string
}

function ListElement(props: ListElementProps) {

  const [buttonId, setButtonId] = useState<string | null>(null)
  const isActive = buttonId != props.activeButtonId

  return(
        <Paper 
          elevation={5}
          key={props.element.process_id}
        >
          <Button
          fullWidth
            size='small'
            // variant='contained'
            color={isActive ? "primary" : "secondary"}
            // color='secondary'
            // sx={{
            //   backgroundColor: 'secondary.',}}

            onClick={(e) => {
              props.setIsNewProcess(false)
              props.setCurrentProcess(props.element)
              setButtonId(e.currentTarget.id)
              props.setActiveButtonId(e.currentTarget.id)
              
            }}
            
          >
            <Grid2 container>
              <Grid2 size={12}>
                {props.element.process_name}
              </Grid2>
              {/* <Grid2 size={6}>
                {props.element.process_id}
              </Grid2> */}
            </Grid2>
          </Button>
        </Paper>
  )

}

