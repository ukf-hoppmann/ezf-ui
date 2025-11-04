import { ValueFormatterParams } from "ag-grid-community";
import { IForm, IFormField, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { ColDef } from "../../../Basics/BasicElements/BaseTable/BaseTable";
import { stringToDateFormatter } from "../../../Basics/BasicElements/BaseTable/ValueFormatter";


interface PrepareColumnDefinitionsProps {
    template: IProcess
    formsToHide: Set<string>
}

export default function prepareColumnDefinitions({
  template,
  formsToHide
}: PrepareColumnDefinitionsProps): ColDef[] {


  let colDefs = getPatientColDefs()
  

  template.forms.flatMap((form: IForm) => {
    
    // if the form is chosen to hide skip its header definition
    if (formsToHide.has(form.form_id)) {return}

    form.form_fields?.map((field: IFormField) => {
      const colDef = {
        headerName: field.field_label,
        field: form.form_name?.toLowerCase() + "." + field.field_name,
        colId: field.field_id,
        valueGetter: (params: {data: IFormField}) => getFieldValueById(params.data, field.field_id),
        filterParams: { buttons: ['apply', 'reset']},
        ... getTypeSpecificParams(field)
      } as ColDef
      colDefs.push(colDef)
    })
  })
    return colDefs

}




const getTypeSpecificParams = (field: IFormField) => {

  
  switch (field.field_type) {
    

    case 'datetime':
    case 'date':
      return {
        filter: "agDateColumnFilter",
        cellDataType: "date",
        valueFormatter: stringToDateFormatter,
        context: "date"
      }
      
      case 'float':
      case 'integer':
        return {
          filter: "agNumberColumnFilter",
          cellDataType: "number",
          context: "number"

          // optional:
          // valueFormatter: (p: ValueFormatterParams) => String(p.value),
        }

      case 'enum':
        return {
          context: "enum",
          filter: true,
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
        headerName: 'Date of Birth', field: 'patient.date_of_birth',
        filter: "agDateColumnFilter",
        cellDataType: "date",
        valueFormatter: stringToDateFormatter,
        filterParams: { buttons: ['apply', 'reset'] }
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
