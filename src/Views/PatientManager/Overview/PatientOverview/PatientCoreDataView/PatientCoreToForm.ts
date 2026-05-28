import { IIdentifier, IPatientCore, newPatientCore } from "../../../../../Redux/Entities/CorePatientEntities";
import { IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { fieldNames } from "./PatientCoreDataView";


export function patientFormToPatientCore(patientFormList: IFormField[], curPatient?: IPatientCore): IPatientCore {
    
    if (!curPatient)
        curPatient = newPatientCore()

    patientFormList.forEach((patientForm) => {
        switch (patientForm.field_label) {
            case 'First Name':
                curPatient.first_name = patientForm.field_value ? patientForm.field_value.toString() : '';
                break;
            
            case 'Last Name':
                curPatient.last_name = patientForm.field_value ? patientForm.field_value.toString() : '';
                break;
            
            case 'Date of Birth':
                curPatient.date_of_birth = patientForm.field_value ? patientForm.field_value.toString() : ''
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
            
            case 'PIZ':
                curPatient.primary_hospital_id = patientForm.field_value ? patientForm.field_value.toString() : '';
                break;
            
            case 'Identifier':

                let newIdentifierList: IIdentifier[] = []
                patientForm.field_list_values?.forEach((identifierForm) => {
                    newIdentifierList.push({
                        value: identifierForm.field_value ? identifierForm.field_value.toString() : '',
                        type: identifierForm.field_label.toString(),
                    })
                })
                curPatient.identifiers = newIdentifierList
                break;

            default:
                break;
        }
    });

    return (curPatient)
}
















export function patientCoreToPatientForm(patientCore: IPatientCore, initialFieldList: IFormField[]): IFormField[] {
    let newFieldList: IFormField[] = []

    console.log("patient: ", patientCore);
    

    initialFieldList.forEach((field) => {
        field = structuredClone(field)  // copy to avoid mutation

        switch (field.field_label) {
            case fieldNames.firstName:
                field.field_value = patientCore.first_name
                newFieldList.push(field)
                break

            case fieldNames.lastName:
                field.field_value = patientCore.last_name
                newFieldList.push(field)
                break

            case fieldNames.dob:    
                field.field_value = patientCore.date_of_birth
                // try {
                //     const dateObj = new Date(patientCore.date_of_birth);
                //     field.field_value = dateObj.toISOString().split('T')[0]
                // } catch (error) {
                //     field.field_value = ''
                // }

                // field.field_value ? Date.parse(patientCore.date_of_birth.toString()) : '';


                // field.field_value = isNaN(dateObj.getTime()) ? '' : dateObj.toISOString().split('T')[0];
                newFieldList.push(field)
                break

            case fieldNames.sex:
                switch (patientCore.sex) {
                    case 'm':
                        field.field_value = 'male';
                        break;
                    case 'f':
                        field.field_value = 'female';
                        break;
                    case 'u':
                    default:
                        field.field_value = 'unknown';
                        break;
                }        
                newFieldList.push(field)
                break

            case fieldNames.piz:
                field.field_value = patientCore.primary_hospital_id
                newFieldList.push(field)
                break

            case fieldNames.identifier:
                let newIdentifierList: IFormField[] = []
                patientCore.identifiers.map((identifier: IIdentifier, index) => {
                    let template = field.field_list_values?.find((curField) => curField.field_label == identifier.type)

                    if (template) {
                        template.field_id = index.toString()
                        template.field_value = identifier.value
                        newIdentifierList.push(template)
                    } else {
                        const newIdentifierField: IFormField = {
                            field_id: index.toString(),
                            field_name: identifier.type,
                            field_label: identifier.type,
                            field_type: 'str',
                            field_value: identifier.value,
                            active: true,
                            field_order: index,
                        }
                        newIdentifierList.push(newIdentifierField)
                        
                    }
                })
                field.field_list_values = newIdentifierList
                newFieldList.push(field)
                break
        }




    })

    console.log(newFieldList);
    
    return newFieldList
}    










