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
    
    //// additional optional values to be added when recursivve forms are implemented
    form_fields?: IFormField[];
    form_value_id?: string;
    parent_form_value_id?: string;
    child_form_value_id?: string;
    isChildPersisted?: boolean; 

    // custom field to check if form has unsaved changes. Not to be sent to backend
    hasUnsavedChanges?: boolean;
}

export function createNewForm(formName?: string, formLabel?: string): IForm {
    return {
        form_id: uuidv4(),
        form_name: formName ?? null,
        form_label: formLabel ?? null,
        form_position: -1, // Assuming -1 means no specific position yet
        form_fields: [] as IFormField[],
        active: null
    };
}


export function createNewChildForm(parentFormValueId: string, formName?: string, formLabel?: string): IForm {
    return {
        form_id: uuidv4(),
        form_name: formName ?? null,
        form_label: formLabel ?? null,
        form_position: -1, // Assuming -1 means no specific position yet
        form_fields: [] as IFormField[],
        parent_form_value_id: parentFormValueId,
        child_form_value_id: uuidv4(),
        active: null
    };
}












export type IFieldTypes = 'str' | 'integer' | 'float' | 'date' | 'datetime' | 'enum' | 'bool' | 'fieldList' | 'form';
export type IFieldValueTypes = string | number | boolean | Date | IFormField[] | null

export interface IFormField {
    // main definition
    field_id: string;
    field_name: string;
    field_label: string;
    field_type: IFieldTypes;
    field_order: number
    field_value: IFieldValueTypes;
    active: boolean | null
    
    /////////////////////////////
    // additional optional values
    field_mandatory?: boolean;
    field_options?: IFiledOption[] | null
    enum_options?: IEnumOption[];
    child_forms?: IForm[] | null;


    // UI specific enrichment elements
    field_regex_restriction?: RegExp;
    field_regex_validation?: RegExp
    restriction_dateField_min_date?: String
    field_list_values?: IFormField[];
    add_new_field_button?: string;

}

export function createNewField(type: IFieldTypes): IFormField {

    return {
        field_id: uuidv4(),
        field_name: '',
        field_label: '',
        field_type: type,
        field_value: null,
        field_order: -1,
        field_mandatory: false,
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



export interface IFiledOption{
    id: string
    filed_id: string
    option: string
    active: boolean
}