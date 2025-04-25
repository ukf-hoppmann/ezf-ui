import { IIdentifier, IPatientCore } from "../../Redux/Entities/CorePatientEntities";
import { IFormField } from "../../Redux/Entities/ProcessManagerEntities";


export function patientFormToPatientCore(patientFormList: IFormField[]): IPatientCore {

    let first_name = '';
    let last_name = '';
    let sex: 'm' | 'f' | 'u' = 'u';
    let identifiers: IIdentifier[] = [];


    patientFormList.map((patientForm) => {
        switch (patientForm.field_name) {
            case 'First Name':
                first_name = patientForm.field_value.toString();
                break;
            case 'Last Name':
                last_name = patientForm.field_value.toString();
                
                break;
            case 'Sex':
                console.log(patientForm.field_value);
                
                switch (patientForm.field_value) {
                    case 'male':
                        sex = "m"
                        break
                    case 'female':
                        sex = "f"
                        break
                    case 'unknown':
                        sex = "u"
                        break
                    default:
                        sex = "u"
                        break
                }
                break;
            case 'Identifier':
                patientForm.field_list_values?.forEach((identifierForm) => {
                    identifiers.push({
                        value: identifierForm.field_value.toString(),
                        type: identifierForm.field_name.toString(),
                    })
                })
                break;
            default:
                break;
        }
    });

    return {
        id: '',
        first_name,
        last_name,
        sex,
        identifiers: identifiers,
    }
}





