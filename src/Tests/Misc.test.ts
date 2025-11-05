import { IPatientCore } from "../Redux/Entities/CorePatientEntities";

test("misc", () => {
    const patient: IPatientCore = {
        id: "2",
        first_name: 'Alice',
        last_name: 'Smith',
        date_of_birth: new Date(1990, 1, 1),
        sex: 'f',
        primary_hospital_id: "1",
        identifiers: [
            { type: 'piz', value: '12345678' },
            { type: 'insurance', value: 'AOK123' },
            { type: 'national_id', value: 'DE987654321' }
        ]
    };
    console.log(patient);
    

    // let initialFieldList: IFormField[] = [
    //     {field_id: '1', field_name: field_names.firstName, field_type: 'str', field_value: '', field_regex_validation: new RegExp('^\\S.*$') , field_mandatory: true, field_label: fieldNames.firstName},
    //     {field_id: '2', field_name: fieldNames.lastName, field_type: 'str', field_value: '', field_regex_validation: new RegExp('^\\S.*$'), field_mandatory: true, field_label: fieldNames.lastName},
    //     {field_id: '3', field_name: fieldNames.dob, field_type: 'date', field_value: '', field_mandatory: true, restriction_dateField_min_date: 'today', field_label: fieldNames.dob},
    //     {field_id: '4', field_name: fieldNames.sex, field_type: 'enum', field_value: '', enum_values: ['male', 'female', 'unknown'], field_mandatory: true, field_label: fieldNames.sex},
    //     {field_id: '5', field_name: fieldNames.piz, field_type: 'str', field_value: '', field_regex_validation: new RegExp('^\\d{8}$'), field_mandatory: true, field_regex_restriction: new RegExp('^\\d*$'), field_label: fieldNames.piz},
    //     // {field_id: '5', field_name: fieldNames.identifier, field_type: 'fieldList', field_value: '', enum_values: ['str'], field_list_values: [
    //     //     {field_id: '1', field_name: fieldNames.piz, field_type: 'str', field_value: '', field_regex_validation: new RegExp('^\\d{8}$'), field_mandatory: true, field_regex_restriction: new RegExp('^\\d*$')},
    //     // ]},
    // ]
    

    // const filledFields = patientCoreToPatientForm(patient, initialFieldList)
    // console.log(filledFields);
    

})