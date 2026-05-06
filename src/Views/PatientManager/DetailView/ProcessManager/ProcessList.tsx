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
import { ValueFormatterParams } from 'ag-grid-community';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { IProcess } from '../../../../Redux/Entities/ProcessManagerEntities';
import { useGetProcessListByIdQuery } from '../../../../Redux/Api/PatientManager/PatientManagerApi';
import { RootState, useAppDispatch } from '../../../../Redux/ReduxStore';
import { stringToDateTimeFormatter } from '../../../Basics/BasicElements/BaseTable/ValueFormatter';
import ProcessTemplateLoader, { fetchProcessBuilder, IFetchProcessBuilder } from '../../../Basics/FunctionalElements/TemplateLoader';
import { setCurProcess, setIsFormPersisted } from '../../../../Redux/Api/PatientManager/PatientManagerSlice';
import { useTranslation } from 'react-i18next';





export default function ProcessList() {

  const curPatient = useSelector((state: RootState) => state.patientManager.curPatient)
  const dispatch = useAppDispatch()
  const { t } = useTranslation();
  const { data: fetchedProcessListData } = useGetProcessListByIdQuery( "template=false&pid=" + curPatient?.id, {skip: curPatient == null});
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
    
    let fetchParams: IFetchProcessBuilder | undefined;
    if (isNewProcess) {
      fetchParams = {
        template: true,
        pid: selectedProcess.process_id,
        includeInactives: false
      }
    } else if (selectedProcess.process_value_id) {
      fetchParams = {
        template: false,
        pid: selectedProcess.process_value_id,
        includeInactives: false
      }
    }

    // if parameters are set fetch the process and set it as current process in the store
    if (fetchParams) {
      fetchProcessBuilder(fetchParams, dispatch).then((process) => {
        if (process) {
          dispatch(setCurProcess({process}))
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


  return (
    <Stack spacing={2}>

      <ProcessTemplateLoader 
        fullTemplate={false}
        includeInactives={false}
        setProcessTemplate={fetchAndSetProcess}
        startIcon={<AddCircle />}
        buttonName={t('processList.newProcess')}
        variant='contained'
      />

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
                <Box children={stringToDateTimeFormatter({value: props.element.created_at} as ValueFormatterParams)} />
              </Stack>
            }
          />
        </Paper>
  )

}