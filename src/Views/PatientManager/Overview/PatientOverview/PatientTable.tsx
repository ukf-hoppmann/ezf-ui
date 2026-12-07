import { Edit } from "@mui/icons-material";
import { IconButton } from "@mui/material";
import { AllCommunityModule, ModuleRegistry } from "ag-grid-community";
import { useNavigate } from "react-router";
import { IPatientCore } from "../../../../Redux/Entities/CorePatientEntities";
import { useLazyGetPatientViewCountQuery, useLazyGetPatientViewQuery } from "../../../../Redux/Api/PatientManager/PatientManagerApi";
import { setCurPatient } from "../../../../Redux/Api/PatientManager/PatientManagerSlice";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import BaseTable, { ColDef } from "../../../Basics/BasicElements/BaseTable/BaseTable";
import { routeInformations } from "../../../Basics/Navigation/Routes";
import {PatientCoreDataView} from "./PatientCoreDataView/PatientCoreDataView";
import logger from "../../../../General/Logging/logger";
import { stringToDateFormatter } from "../../../Basics/BasicElements/BaseTable/ValueFormatter";
import { useTranslation } from "react-i18next";
import { FieldTypes } from "../../../../Redux/Entities/ProcessManagerEntities";



ModuleRegistry.registerModules([AllCommunityModule]);

interface IPatientTableProps {
  setRightSideView: (view: React.ReactNode) => void
}


export default function PatientTable({setRightSideView}: IPatientTableProps) {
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

    nextPat ? dispatch(setCurPatient({patient: nextPat, isNew: false})) : '';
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
  const { t } = useTranslation();
	const colDefs: ColDef[] = [
		{
			headerName: '',
			field: '',
      colId: "",
			cellRenderer: (row: any) => <EditButton setRightSideView={setRightSideView} row={row} setNextPatient={setNextPatient} />,
			resizable: false,
			minWidth: 48,
			maxWidth: 48,
			cellStyle: { paddingInline: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' },
			cellDataType: 'text',
      context: {
        backendFieldType: FieldTypes.String
      }
    },
    {
			headerName: t("overviewView.patientOverview.patientTable.primaryHospitalId"),
			field: 'primary_hospital_id',
      colId: 'primary_hospital_id',
			filter: true,
			filterParams: { buttons: ['apply', 'reset'] },
			cellDataType: "text",
      context: {
        backendFieldType: FieldTypes.String
      },
    },
    {
      headerName: t("overviewView.patientOverview.patientTable.firstName"),
      field: 'first_name',
      colId: 'first_name',
      filter: true,
      filterParams: { buttons: ['apply', 'reset' ] },
      cellDataType: "text",
      context: {
        backendFieldType: FieldTypes.String
      },
    },
    {
      headerName: t("overviewView.patientOverview.patientTable.lastName"),
      field: 'last_name',
      colId: 'last_name',
      filter: true,
      filterParams: { buttons: ['apply', 'reset'] },
      cellDataType: "text",
      context: {
        backendFieldType: FieldTypes.String
      },
    },
    {
      headerName: t("overviewView.patientOverview.patientTable.dateOfBirth"),
      field: 'date_of_birth',
      colId: 'date_of_birth',
      filter: true,
      cellDataType: "date",
      valueFormatter: stringToDateFormatter,
      filterParams: { buttons: ['apply', 'reset'] },
      context: {
        backendFieldType: FieldTypes.Date
      },
    },
    {
      headerName: t("overviewView.patientOverview.patientTable.sex"),
      field: 'sex',
      colId: 'sex',
      filter: true,
      filterParams: { buttons: ['apply', 'reset'] },
      cellDataType: "text",
      context: {
        backendFieldType: FieldTypes.Enum
      },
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
      size='small'
      onClick={editButtonAction}
      children={<Edit fontSize='small' />}
    />
  )

}
