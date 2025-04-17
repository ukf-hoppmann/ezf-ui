export interface Patient {
    piz: string;
    processes: Process[];
}

export interface Process {
    process_id: string;
    process_name: string;
    process_value_id?: string
    created_at: Date;
    forms?: Form[];
}

export interface Form {
    form_id: string;
    form_name: string;
    form_position: number;
    form_fields?: FormField[];
}

export interface FormField {
    field_id: string;
    field_name: string;
    field_type: string;
    field_value: string | number | boolean | Date;
    field_mandatory: boolean;
    field_order: number;
    enum_values?: string[];
}
