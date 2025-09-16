import { ValueFormatterParams } from "ag-grid-community";
import { IForm, IFormField, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { ColDef } from "../../../Basics/BasicElements/BaseTable/BaseTable";


interface PrepareColumnDefinitionsProps {
    template: IProcess
}

export default function prepareColumnDefinitions({template}: PrepareColumnDefinitionsProps): ColDef[] {


  let colDefs = getPatientColDefs()
  

  // console.log("TEMPLATE", template);
  template.forms.flatMap((form: IForm) => {
    // console.log("FORM: ", form);
    
    form.form_fields?.map((field: IFormField) => {
      // console.log("FIELD: ", field);
      const colDef = {
        headerName: field.field_label,
        valueGetter: (params: {data: IFormField}) => getFieldValueById(params.data, field.field_id),
        filterParams: { buttons: ['apply', 'reset']},
        ... getTypeSpecificParams(field)
      } as ColDef
      colDefs.push(colDef)
    })
  })
  console.log(colDefs);
  
    return colDefs

}




const getTypeSpecificParams = (field: IFormField) => {

  
  switch (field.field_type) {
    
    case 'datetime':
      case 'date':
      return {
        filter: "agDateColumnFilter",
        cellDataType: "dateTime",
        valueFormatter: (params: ValueFormatterParams) => {
          const v = (params as any)?.value;
          if (v == null) return "";                    // render empty cell for null/undefined
          const d = v instanceof Date ? v : new Date(v); // accept Date, ISO string, timestamp
          if (Number.isNaN(d.getTime())) return String(v ?? ""); // fallback for non-parsable values
          return d.toISOString().replace(/[TZ]/g, " ").trim().slice(0, -4);
        },
      }
      
      case 'float':
      case 'integer':
        return {
          filter: "agNumberColumnFilter",
          cellDataType: "number",
          // optional:
          // valueFormatter: (p: ValueFormatterParams) => String(p.value),
        }

    default:
      return {
        filter: true,
      }


  }
} 



const getPatientColDefs = (): ColDef[] => {
  return [
      {
        headerName: 'PIZ',
        field: 'patient.primary_hospital_id',
        filter: true,
        filterParams: { buttons: ['apply', 'reset'] },
        minWidth: 100
      },
      {
        headerName: 'First Name', field: 'patient.first_name',
        filter: true, filterParams: { buttons: ['apply', 'reset' ] }
      },
      {
        headerName: 'Last Name', field: 'patient.last_name',
        filter: true, filterParams: { buttons: ['apply', 'reset'] }
      },
      {
        headerName: 'Date of Birth', field: 'patient.birth_date',
        filter: true, filterParams: { buttons: ['apply', 'reset'] }
      },
      {
        headerName: 'Sex', field: 'patient.sex',
        filter: true, filterParams: { buttons: ['apply', 'reset'] }
      },
    ] as ColDef[];
}





// Finds the first field value by field_id across all forms
const getFieldValueById = (data: any, fieldId: string) => {
  if (!data?.fieldsByForms) return null;
  for (const ff of data.fieldsByForms) {
    const hit = ff.fields?.find((f: any) => f.field_id === fieldId);
    if (hit) return hit.field_value ?? null;
  }
  return null;
};



// Optionally: find by field_name or field_label instead of field_id
const getFieldValueByLabel = (data: any, fieldLabel: string) => {
  if (!data?.fieldsByForms) return null;
  for (const ff of data.fieldsByForms) {
    const hit = ff.fields?.find((f: any) => f.field_label === fieldLabel);
    if (hit) return hit.field_value ?? null;
  }
  return null;
};

