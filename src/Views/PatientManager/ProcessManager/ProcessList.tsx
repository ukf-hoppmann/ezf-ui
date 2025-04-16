/**
 * Component representing the Process List view.
 * 
 * This component displays a list of processes associated with the current patient
 * and allows the user to select or create a new process. It handles fetching 
 * process data (both template and patient-specific) and updates the current process 
 * in the Redux store accordingly.
 * 
 * @component
 * @returns {JSX.Element} The rendered ProcessList component.
 */


import { AddCircle } from '@mui/icons-material';
import {
  Button,
  Grid2,
  Paper,
  Popover,
  Stack,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Process } from '../../../Redux/Entities/ProcessManagerEntities';
import { useAppDispatch } from '../../../Redux/General/GetSelectors';
import { useGetProcessListByPatientIdQuery, useLazyGetProcessByProcessValueIdQuery, useLazyGetTemplateProcessListQuery, useLazyGetTemplateProcessQuery } from '../../../Redux/PatientManager/PatientManagerApi';
import { setCurProcess } from '../../../Redux/PatientManager/PatientManagerSlice';
import { RootState } from '../../../Redux/ReduxStore';







export default function ProcessList() {

  const curPatient = useSelector((state: RootState) => state.patientManager.curPatient)
  const curProcess = useSelector((state: RootState) => state.patientManager.curProcess)
  const dispatch = useAppDispatch()
  const [fetchPatientProcess, {data: patientProcess, reset: resetPatient}] = useLazyGetProcessByProcessValueIdQuery()
  const [fetchTemplateProcess, {data: templateProcess, reset: resetTemplate}] = useLazyGetTemplateProcessQuery()
  const { data: processListData } = useGetProcessListByPatientIdQuery(curPatient?.id ?? "", {skip: curPatient == null});
  // const [processHasChanged, setProcessHasChanged] = useState<'template' | 'patient' | null>(null)

  /* 
    When a new process is chosen check if it is new or an existing (has processValueId)
    if isNew -> fetch template process and set curProcess to templateProcess
    if !isNew -> fetch patientProcess and set curProcess to pateintProcess
  */
  const setCurrentProcess = (selectedProcess: Process) => {
    console.log("SetProcess")
    if (!selectedProcess)
      return

    const isNewProcess = selectedProcess.process_value_id == null
    // This is a new process -> loads template data
    if (isNewProcess) {
      console.log("Load Template");
      fetchTemplateProcess(selectedProcess.process_id)
      resetPatient()
    // this is an existing process -> loads process value based data
    } else if (selectedProcess.process_value_id) {
      console.log("Load PatBased");
      fetchPatientProcess({processValueId: selectedProcess.process_value_id})
      resetTemplate
    }
  }

  useEffect(() => {
      console.log("Process has changed");
      console.log(curProcess);
      
  }, [curProcess])


  useEffect(() => {
    console.log("Template process has changed");
    if (templateProcess != null) {
      dispatch(setCurProcess({process: templateProcess}))
    }
  }, [templateProcess])

  useEffect(() => {
    console.log("Patient process has changed");
    if (patientProcess != null) {
      dispatch(setCurProcess({process: patientProcess}))
    }
  }, [patientProcess])




  
  //////////////////////////////
  //// Popover hooks & functions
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
            setActiveButtonId={setActiveButtonId}
            activeButtonId={activeButtonId}
          />
      )}
      
     

      <TemplatePopover 
        templateList={templateList}
        isOpen={isOpen}
        setAnchorEl={setAnchorEl}
        anchorEl={anchorEl}
        setCurrentProcess={setCurrentProcess}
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
  setActiveButtonId: (id: string) => void
}

function TemplatePopover(props: TemplatePopoverProps) {

  return (
    <Popover
    open={props.isOpen}
    onClose={() => props.setAnchorEl(null)}
    anchorEl={props.anchorEl}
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
  setActiveButtonId: (id: string) => void
  activeButtonId: string
}

function ListElement(props: ListElementProps) {

  const [buttonId, setButtonId] = useState<string | null>(null)
  const isActive = buttonId != props.activeButtonId

  return(
        <Paper 
          elevation={1}
          key={props.element.process_id}
        >
          <Button
          fullWidth
            size='small'
            variant='outlined'
            color={isActive ? "primary" : "secondary"}
            onClick={(e) => {
              props.setCurrentProcess(props.element)
              setButtonId(e.currentTarget.id)
              props.setActiveButtonId(e.currentTarget.id)
              
            }}
            
          >
            <Grid2 container>
              <Grid2 size={12}>
                {props.element.process_name}
              </Grid2>
            </Grid2>
          </Button>
        </Paper>
  )

}

