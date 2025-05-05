import { IIdentifier, IPatientCore } from "../../Redux/Entities/CorePatientEntities";
import { IFormField } from "../../Redux/Entities/ProcessManagerEntities";


export function patientFormToPatientCore(patientFormList: IFormField[], curPatient?: IPatientCore): IPatientCore {
    if (!curPatient)
        curPatient = {} as IPatientCore
        

    // let first_name = '';
    // let last_name = '';
    // let birth_date = '';
    // let sex: 'm' | 'f' | 'u' = 'u';
    // let identifiers: IIdentifier[] = [];


    patientFormList.map((patientForm) => {
        switch (patientForm.field_name) {
            case 'First Name':
                curPatient.first_name = patientForm.field_value.toString();
                break;
            
            case 'Last Name':
                curPatient.last_name = patientForm.field_value.toString();
                break;
            
            case 'Date of Birth':
                curPatient.birth_date = patientForm.field_value.toString()
                break;

            case 'Sex':
                switch (patientForm.field_value) {
                    case 'male':
                        curPatient.sex = "m"
                        break
                    case 'female':
                        curPatient.sex = "f"
                        break
                    case 'unknown':
                    default:
                        curPatient.sex = "u"
                        break
                }
                break;
            
            case 'Identifier':
                patientForm.field_list_values?.forEach((identifierForm) => {
                    curPatient.identifiers.push({
                        value: identifierForm.field_value.toString(),
                        type: identifierForm.field_name.toString(),
                    })
                })
                break;

            default:
                break;
        }
    });

    return (curPatient)
}
















export function patientCoreToPatientForm(patient: IPatientCore, initialFieldList: IFormField[]): IFormField[] {
    return initialFieldList.map((field) => {
        const newField = { ...field }; // shallow copy to avoid mutation

        switch (field.field_name) {
            case 'First Name':
                newField.field_value = patient.first_name;
                break;

            case 'Last Name':
                newField.field_value = patient.last_name;
                break;

            case 'Date of Birth':
                newField.field_value = patient.birth_date;
                break;

            case 'Sex':
                switch (patient.sex) {
                    case 'm':
                        newField.field_value = 'male';
                        break;
                    case 'f':
                        newField.field_value = 'female';
                        break;
                    case 'u':
                    default:
                        newField.field_value = 'unknown';
                        break;
                }        
                break;

            case 'Identifier':
                newField.field_list_values = patient.identifiers.map((identifier: IIdentifier, index) => {
                    let template = newField.field_list_values?.find((field) => field.field_name == identifier.type)

                    if (template) {
                        template.field_value = identifier.value
                        return template
                    } else {
                        return ({
                        field_id: `${index}`, // or another unique value    
                        field_name: identifier.type,
                        field_type: 'str', // or infer based on identifier type
                        field_value: identifier.value,
                        })
                    }    
                }    
                    
                );
                break;

            default:
                // leave other fields untouched
                break;
        }        

        return newField;
    });    
}    










