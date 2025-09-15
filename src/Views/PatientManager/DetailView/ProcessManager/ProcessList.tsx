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
  Box,
  Button,
  Paper,
  Stack
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { IProcess } from '../../../../Redux/Entities/ProcessManagerEntities';
import { useGetProcessListByPatientIdQuery, useLazyGetProcessByIdQuery, useLazyGetTemplateProcessListQuery } from '../../../../Redux/PatientManager/PatientManagerApi';
import { setCurProcess } from '../../../../Redux/PatientManager/PatientManagerSlice';
import { RootState, useAppDispatch } from '../../../../Redux/ReduxStore';
import ProcessTemplateLoader from '../../../Basics/FunctionalElements/TemplateLoader';




export default function ProcessList() {

  const curPatient = useSelector((state: RootState) => state.patientManager.curPatient)
  const dispatch = useAppDispatch()
  const [fetchProcess] = useLazyGetProcessByIdQuery()
  const { data: fetchedProcessListData } = useGetProcessListByPatientIdQuery(curPatient?.id ?? "", {skip: curPatient == null});
  const [processList, setProcessList] = useState<IProcess[]>([])


  /* 
    When a new process is chosen check if it is new or an existing (has processValueId)
    if isNew -> fetch template process and set curProcess to templateProcess
    if !isNew -> fetch patientProcess and set curProcess to pateintProcess
  */
  const fetchAndSetProcess = (selectedProcess: IProcess) => {
    
    if (!selectedProcess)
      return
    
    // If this is a new process, fetch the template process
    // If this is an existing process, fetch the patient process
    const isNewProcess = selectedProcess.process_value_id == null
    let fetchParam 
    if (isNewProcess) {
      fetchParam = {isTemplate: true, fetchId: selectedProcess.process_id}
    } else if (selectedProcess.process_value_id) {
      fetchParam = {isTemplate: false, fetchId: selectedProcess.process_value_id}
    }
    
    if (fetchParam) {
      fetchProcess(fetchParam).then((response) => {
        if (response.data) {
          dispatch(setCurProcess({process: response.data}))
        }
      })
    }
  }

  // wait for the fetched process list data to be available
  // and then set the process list in the component state
  useEffect(() => {
    if (fetchedProcessListData != null) {
      const sortedProcessList = (fetchedProcessListData ? [...fetchedProcessListData] : []).sort((a, b) => (a.created_at > b.created_at) ? -1 : 1)
      setProcessList(sortedProcessList)
      fetchAndSetProcess(sortedProcessList[0])
    } else {
      setProcessList([])
    }
  }, [fetchedProcessListData])




  //////////////////////////////
  //// Popover hooks & functions
  const [ fetchTemplateList, { data: templateList } ] = useLazyGetTemplateProcessListQuery();
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const handleNewProcessClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
    fetchTemplateList()
  }


  return (
    <Stack spacing={2}>

      <ProcessTemplateLoader 
        fullTemplate={false}
        setProcessTemplate={fetchAndSetProcess}
        startIcon={<AddCircle />}
        buttonName={'New Process'}
      />


      {/* <Button 
        variant='contained'
        onClick={handleNewProcessClick}
        startIcon={<AddCircle />}
        children={'New Process'}
      />
      <ProcessTemplateChooserPopover
        templateList={templateList}
        setAnchorEl={setAnchorEl}
        anchorEl={anchorEl}
        onProcessSelection={fetchAndSetProcess}
      /> */}



      {processList.map((element: IProcess) => 
        <ListElement
          key={element.process_value_id}
          element={element}
          setCurrentProcess={fetchAndSetProcess}
        />
      )}


    </Stack>
  );
}




interface ListElementProps {
  element: IProcess;
  setCurrentProcess: (curProcess: IProcess) => void
}

function ListElement(props: ListElementProps) {

  const curProcess = useSelector((state: RootState) => state.patientManager.curProcess)

  return(
        <Paper 
          elevation={1}
          key={props.element.process_id}
        >
          <Button
            
            fullWidth
            variant='outlined'
            
            color={
              props.element.process_value_id == curProcess?.process_value_id
                ? "secondary"
                : "primary"
            }
            
            onClick={() => {
              props.setCurrentProcess(props.element)
            }}
            
            children={
              <Stack spacing={0}>
                <Box children={props.element.process_name} />
                <Box children={props.element.created_at} />
              </Stack>
            }
          />
        </Paper>
  )

}