export interface IPatient {
    piz: string;
    processes: IProcess[];
}

export interface IProcess {
    process_id: string;
    process_name: string;
    process_value_id?: string
    current_step: number;
    changed_at: Date;
    created_at: Date;
    forms?: IForm[];
}

export interface IForm {
    form_id: string;
    form_name: string;
    form_label: string;
    form_position: number;
    form_fields?: IFormField[];
}

export interface IFormField {
    // main definition
    field_id: string;
    field_name: string;
    field_label: string;
    field_type: string;
    field_value: string | number | boolean | Date | IFormField[] | null;

    // additional optional values
    field_mandatory?: boolean;
    field_order?: number;
    enum_values?: string[];
    field_regex_restriction?: RegExp;
    field_regex_validation?: RegExp
    restriction_dateField_min_date?: String
    field_list_values?: IFormField[];
    add_new_field_button?: string;
    
}
