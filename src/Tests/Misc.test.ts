import { patientCoreToPatientForm } from "../General/DataMapper/PatientCoreToForm";
import { IPatientCore } from "../Redux/Entities/CorePatientEntities";
import { IFormField } from "../Redux/Entities/ProcessManagerEntities";

test("misc", () => {
    const patient: IPatientCore = {
        id: "2",
        first_name: 'Alice',
        last_name: 'Smith',
        birth_date: '1990-01-01',
        sex: 'f',
        primary_hospital_id: "1",
        identifiers: [
            { type: 'piz', value: '12345678' },
            { type: 'insurance', value: 'AOK123' },
            { type: 'national_id', value: 'DE987654321' }
        ]
    };

    let initialFieldList: IFormField[] = [
        {field_id: '1', field_name: 'First Name', field_type: 'str', field_value: '', field_mandatory: false},
        {field_id: '2', field_name: 'Last Name', field_type: 'str', field_value: '', },
        {field_id: '3', field_name: 'Date of Birth', field_type: 'date', field_value: ''},
        {field_id: '4', field_name: 'Sex', field_type: 'enum', field_value: '', enum_values: ['male', 'female', 'unknown']},
        {field_id: '5', field_name: 'Identifier', field_type: 'fieldList', field_value: '', add_new_field_button: 'Add Identifyer' ,field_list_values: [
            // {field_id: '1', field_name: 'PIZ', field_type: 'int', field_value: ''}
            {field_id: '1', field_name: 'piz', field_type: 'float', field_value: '', field_regex_restriction: new RegExp('^\\d{8}$'), field_mandatory: true},
        ] },
        // {field_id: '5', field_name: '', field_type: '', field_value: '', }
    ]

    const filledFields = patientCoreToPatientForm(patient, initialFieldList)
    console.log(filledFields);
    

})