import { v4 as uuidv4 } from "uuid";

export interface IPatient {
    piz: string;
    processes: IProcess[];
}

export interface IProcess {
    process_id: string;
    process_name: string | null;
    process_value_id?: string
    current_step: number;
    changed_at: string;
    created_at: string;
    forms: IForm[];
}

// Helper function to get current date as Date type with only yyyy/mm/dd (time set to 00:00:00)
function getCurrentDateOnly(): Date {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function createNewProcess(): IProcess {
    return {
        process_id: uuidv4(),
        process_name: "New Process",
        process_value_id: undefined,
        current_step: 0,
        changed_at: getCurrentDateOnly().toString(),
        created_at: getCurrentDateOnly().toString(),
        forms: [] as IForm[],
    };
}

export interface IForm {
    form_id: string;
    form_name: string | null;
    form_label: string | null;
    form_position: number;
    active: boolean | null;
    created_at: string;
    
    //// additional optional values to be added when recursivve forms are implemented
    form_fields?: IFormField[];
    form_value_id?: string;
    parent_form_value_id?: string;
}

export function createNewForm(formName?: string, formLabel?: string): IForm {
    return {
        form_id: uuidv4(),
        form_name: formName ?? null,
        form_label: formLabel ?? null,
        form_position: -1, // Assuming -1 means no specific position yet
        form_fields: [] as IFormField[],
        created_at: getCurrentDateOnly().toString(),
        active: null
    };
}





export enum FieldTypes {
    String = 'str',
    Integer = 'integer',
    Float = 'float',
    Date = 'date',
    DateTime = 'datetime',
    Enum = 'enum',
    Bool = 'bool',
    FieldList = 'fieldList',
    Form = 'form'
}
export type IFieldValueTypes = string | number | boolean | Date | IFormField[] | null

export interface IFormField {
    // main definition
    field_id: string;
    field_name: string;
    field_label: string;
    field_type: FieldTypes;
    field_order: number
    field_value: IFieldValueTypes;
    active: boolean | null
    
    /////////////////////////////
    // additional optional values
    // field_mandatory?: boolean;
    field_options?: IFieldOption[] | null
    field_extensions?: IFieldExtension
    enum_options?: IEnumOption[];
    child_forms?: IForm[] | null;
    child_form_id?: string


    // UI specific enrichment elements
    field_regex_restriction?: RegExp;
    field_regex_validation?: RegExp
    restriction_dateField_min_date?: String
    field_list_values?: IFormField[];
    add_new_field_button?: string;

}


export interface IFieldExtension {
    unique_field_values?: any[];
}

export function getEmptyFieldExtension(): IFieldExtension {
    return {
        unique_field_values: []
    }
}


export function createNewField(type: FieldTypes): IFormField {

    return {
        field_id: uuidv4(),
        field_name: '',
        field_label: '',
        field_type: type,
        field_value: null,
        field_order: -1,
        // field_mandatory: false,
        active: null
    } as IFormField;
}



export interface IEnumOption {
    id: string
    option: string
    position: number
    active: boolean
}

export function createNewEnumOption(): IEnumOption {
    return {
        id: uuidv4(),
        option: '',
        position: -1,
        active: true
    } as IEnumOption;
}


export enum FieldOptionTypes {
  ChildFormValueLabel = 'child_formvalue_label',
  SingleChildFormValue = 'single_child_formvalue',
  UniqueFieldValue = 'unique_fieldvalue',
  RequiredField = 'required_field',
  BoolPresetTrue = 'bool_preset_true',
  BoolPresetFalse = "bool_preset_false"
}

export interface IFieldOption{
    id: string
    option: FieldOptionTypes   
    value?: IFieldOptionValues
    active: boolean
}


export interface IFieldOptionValues {
    active: string[]
    inactive: string[]
}

export function createNewFieldOption(option: FieldOptionTypes,
): IFieldOption {
    return {
        id: uuidv4(),
        option,
        active: true
    } as IFieldOption;
}