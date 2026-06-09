import { IPatientCore, newPatientCore } from "../../../../../Redux/Entities/CorePatientEntities";
import { createNewFieldOption, FieldOptionTypes, FieldTypes, IEnumOption, IFieldOption, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities";

interface PatientCoreToPatientFormProps {
    patientCore: IPatientCore,
    initialFieldList: IFormField[],
    translation: (key: string) => string
}

export function patientCoreToPatientForm({patientCore, initialFieldList, translation}: PatientCoreToPatientFormProps): IFormField[] {

  const fieldMap = getFieldMap({ translation });

  return initialFieldList.map((field) => {
    const mapping = fieldMap[field.field_id as keyof typeof fieldMap];
    return {
      ...structuredClone(field),
      field_name: mapping.fieldName,
      field_label: mapping.label,
      field_value: getPatientValue(patientCore, field.field_id),
    };
  });

}





function getPatientValue(patient: IPatientCore, fieldId: string): string {

  switch (fieldId) {
    case "firstName":
      return patient.first_name;
    case "lastName":
      return patient.last_name;
    case "dob":
      return patient.date_of_birth;
    case "sex":
      return {
        m: "male",
        f: "female",
        u: "unknown",
      }[patient.sex];
    case "piz":
      return patient.primary_hospital_id;
    default:
      return "";
  }
}



function setPatientValue(patient: IPatientCore, fieldId: string, value: string): IPatientCore {

  switch (fieldId) {
    case "firstName":
      patient.first_name = value;
      break;
    case "lastName":
      patient.last_name = value;
      break;
    case "dob":
      patient.date_of_birth = value;
      break;
    case "sex":
      patient.sex = value === "male" ? "m" : value === "female" ? "f" : "u";
      break;
    case "piz":
      patient.primary_hospital_id = value;
      break;
  }

  return patient;
}




export function patientFormToPatientCore(
  patientFormList: IFormField[],
  curPatient: IPatientCore = newPatientCore()
): IPatientCore {
  patientFormList.forEach((field) => {
    const value = field.field_value?.toString() ?? "";
    curPatient = setPatientValue(curPatient, field.field_id, value);
  });

  return curPatient;
}


export function getFieldMap({translation}: {translation: (key: string) => string}){
    return {
        firstName: {fieldName: 'firstName', label: translation('overviewView.patientOverview.patientTable.firstName')},
        lastName: {fieldName: 'lastName', label: translation('overviewView.patientOverview.patientTable.lastName')},
        dob: {fieldName: 'dob', label: translation('overviewView.patientOverview.patientTable.dateOfBirth')},
        sex: {fieldName: 'sex', label: translation('overviewView.patientOverview.patientTable.sex')},
        // identifier: {key: 'identifier', label: translation('overviewView.patientOverview.patientTable.identifier')},
        piz: {fieldName: 'piz', label: translation('overviewView.patientOverview.patientTable.primaryHospitalId')}
    }
}

const sexOptions: IEnumOption[] = [
    {id: "male", active: true, option: "male", position: 0},
    {id: "female", active: true, option: "female", position: 0},
    {id: "unknown", active: true, option: "unknown", position: 0}
]

const fieldOptions: IFieldOption[] = [
    createNewFieldOption(FieldOptionTypes.RequiredField)
]



export const initialFieldList: IFormField[] = [
	{
		field_id: "firstName",
		field_name: "",
		field_type: FieldTypes.String,
		field_value: "",
		field_regex_validation: new RegExp("^\\S.*$"),
		field_label: "",
		active: true,
		field_order: 0,
		field_options: fieldOptions,
	},
	{
		field_id: "lastName",
		field_name: "",
		field_type: FieldTypes.String,
		field_value: "",
		field_regex_validation: new RegExp("^\\S.*$"),
		field_label: "",
		active: true,
		field_order: 1,
		field_options: fieldOptions,
	},
	{
		field_id: "dob",
		field_name: "",
		field_type: FieldTypes.Date,
		field_value: "",
		restriction_dateField_min_date: "today",
		field_label: "",
		active: true,
		field_order: 2,
		field_options: fieldOptions,
	},
	{
		field_id: "sex",
		field_name: "",
		field_type: FieldTypes.Enum,
		field_value: "",
		enum_options: sexOptions,
		field_label: "",
		active: true,
		field_order: 3,
		field_options: fieldOptions,
	},
	{
		field_id: "piz",
		field_name: "",
		field_type: FieldTypes.String,
		field_value: "",
		field_regex_validation: new RegExp("^\\d{8}$"),
		field_regex_restriction: new RegExp("^\\d*$"),
		field_label: "",
		active: true,
		field_order: 4,
		field_options: fieldOptions,
	},
];