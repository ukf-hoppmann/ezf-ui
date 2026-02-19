import { Edit } from "@mui/icons-material";
import { IconButton } from "@mui/material";
import { AllCommunityModule, ModuleRegistry } from "ag-grid-community";
import { useNavigate } from "react-router";
import { IPatientCore } from "../../../../Redux/Entities/CorePatientEntities";
import { useLazyGetPatientViewCountQuery, useLazyGetPatientViewQuery } from "../../../../Redux/PatientManager/PatientManagerApi";
import { setCurPatient } from "../../../../Redux/PatientManager/PatientManagerSlice";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import BaseTable, { ColDef } from "../../../Basics/BasicElements/BaseTable/BaseTable";
import { routeInformations } from "../../../Basics/Navigation/Routes";
import PatientCoreDataView from "./PatientCoreDataView/PatientCoreDataView";
import logger from "../../../../General/Logging/logger";
import { stringToDateFormatter } from "../../../Basics/BasicElements/BaseTable/ValueFormatter";



ModuleRegistry.registerModules([AllCommunityModule]);

interface IPatientTableProps {
  setRightSideView: (view: React.ReactNode) => void
}


export default function PatientTable({setRightSideView}: IPatientTableProps) {
  // const [fetchRowCountQuery] = useLazyGetPatientCountWithParametersQuery()
  // const [fetchRowsWithParamsQuery] = useLazyGetPatientListWithParametersQuery()
  const [fetchRowCountQuery] = useLazyGetPatientViewCountQuery()
  const [fetchRowsWithParamsQuery] = useLazyGetPatientViewQuery()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  


  const setNextPatient = (nextPat: IPatientCore | undefined) => {

    logger({
      element: "patient_table",
      action: "Changing patient.",
      message: `Changing current patient to ${nextPat ? nextPat.primary_hospital_id : 'undefined'}.`
    })

    nextPat ? dispatch(setCurPatient(nextPat)) : '';
  }


  const onRowClicked = (newPatient: IPatientCore) => {
    setNextPatient(newPatient)
    setRightSideView(null)
  }


  const onRowDoubleClicked = () => {
     navigate('/' + routeInformations.singlePatient.path);
  }






  return (
    <BaseTable
      colDefs={getColDefs({
        setNextPatient,
        setRightSideView
      })}
      fetchRowCountQuery={fetchRowCountQuery}
      fetchRowsWithParamsQuery={fetchRowsWithParamsQuery}
      searchPrefix="table=patients"
      onRowClicked={onRowClicked}
      onRowDoubleClicked={onRowDoubleClicked}
    />
  )

}





interface GetColDefsProps {
  setRightSideView: (view: React.ReactNode) => void
  setNextPatient: (nextPat: IPatientCore | undefined) => void
}


const getColDefs = ({setRightSideView, setNextPatient}: GetColDefsProps) => {
    
	const colDefs: ColDef[] = [
		{
			headerName: '',
			field: '',
      colId: "",
			cellRenderer: (row: any) => <EditButton setRightSideView={setRightSideView} row={row} setNextPatient={setNextPatient} />,
			resizable: false,
			minWidth: 80,
			maxWidth: 80,
			cellDataType: 'text',
      context: {
        backendFieldType: 'str'
      }
    },
    {
			headerName: 'PIZ',
			field: 'primary_hospital_id',
      colId: 'primary_hospital_id',
			filter: true,
			filterParams: { buttons: ['apply', 'reset'] },
			cellDataType: "text",
      context: {
        backendFieldType: 'str'
      },

      // // this cellRenderer is needed to add a data-seleniumtestid attribute to the cell, which is used in the selenium tests to identify the cell
      // cellRenderer: (params: any) => (
      //   <span data-seleniumtestid={`patient-piz-${params.value}`}>
      //     {params.value}
      //   </span>
      // )
    },
    {
      headerName: 'First Name',
      field: 'first_name',
      colId: 'first_name',
      filter: true,
      filterParams: { buttons: ['apply', 'reset' ] },
      cellDataType: "text",
      context: {
        backendFieldType: 'str'
      },
      // // add data-seleniumtestid attribute to the cell for selenium tests
      // cellRenderer: (params: any) => (
      //   <span data-seleniumtestid={`patient-first_name-${params.value}`}>
      //     {params.value}
      //   </span>
      // )
    },
    {
      headerName: 'Last Name',
      field: 'last_name',
      colId: 'last_name',
      filter: true,
      filterParams: { buttons: ['apply', 'reset'] },
      cellDataType: "text",
      context: {
        backendFieldType: 'str'
      },
      // // add data-seleniumtestid attribute to the cell for selenium tests
      // cellRenderer: (params: any) => (
      //   <span data-seleniumtestid={`patient-last_name-${params.value}`}>
      //     {params.value}
      //   </span>
      // )
    },
    {
      headerName: 'Date of Birth',
      field: 'date_of_birth',
      colId: 'date_of_birth',
      filter: true,
      cellDataType: "date",
      valueFormatter: stringToDateFormatter,
      filterParams: { buttons: ['apply', 'reset'] },
      context: {
        backendFieldType: 'date'
      },
      // // add data-seleniumtestid attribute to the cell for selenium tests
      // cellRenderer: (params: any) => (
      //   <span data-seleniumtestid={`patient-dob-${params.value}`}>
      //     {params.value}
      //   </span>
      // )
    },
    {
      headerName: 'Sex',
      field: 'sex',
      colId: 'sex',
      filter: true,
      filterParams: { buttons: ['apply', 'reset'] },
      cellDataType: "text",
      context: {
        backendFieldType: 'enum'
      },
      // // add data-seleniumtestid attribute to the cell for selenium tests
      // cellRenderer: (params: any) => (
      //   <span data-seleniumtestid={`patient-sex-${params.value}`}>
      //     {params.value}
      //   </span>
      // )
    },
	]

	return colDefs
  
}





interface IEditButtonProps {
  setRightSideView: ((view: React.ReactNode) => void)
  row: any
  setNextPatient: (nextPat: IPatientCore | undefined) => void
}
const EditButton = (props: IEditButtonProps) => {


  const editButtonAction = () => {
    props.setNextPatient(props.row.data);
    props.setRightSideView(<PatientCoreDataView setView={props.setRightSideView} />)
  }

  return (
    <IconButton
      aria-label='edit button'
      onClick={editButtonAction}
      children={<Edit />}
    />
  )

}
