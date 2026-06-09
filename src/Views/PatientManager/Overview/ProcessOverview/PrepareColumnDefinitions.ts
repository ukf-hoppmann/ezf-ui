import { FieldTypes, IForm, IFormField, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { ColDef, ICustomColAnnotations } from "../../../Basics/BasicElements/BaseTable/BaseTable";
import { CustomCheckBox } from "../../../Basics/BasicElements/BaseTable/CustomComponents";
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

		let fieldList: string[] = []
		form.form_fields?.map((field: IFormField) => {
		fieldList.push(field.field_id)
		
		const customColAnnotations: ICustomColAnnotations = {
			backendFieldType: field.field_type
		}


		const colDef: ColDef = {
			headerName: field.field_label,
			field: form.form_name?.toLowerCase() + "." + field.field_name,
			colId: field.field_id,
			valueGetter: (params: {data: IFormField}) => getFieldValueById(params.data, field.field_id),
			filterParams: { buttons: ['apply', 'reset']},
			filter: true,
			... getTypeSpecificParams(field),
			context: customColAnnotations
		}
		colDefs.push(colDef)

		})
  	})
    
	
	return colDefs


}



type TypeSpecificColDef = Pick<
  ColDef,
  'cellDataType' | 'filter' | 'valueFormatter' | 'cellRenderer'
>;


// function getTypeSpecificParams(field: IFormField): {cellDataType: BaseCellDataType, any} {
const getTypeSpecificParams = (field: IFormField): TypeSpecificColDef =>  {
  
  switch (field.field_type) {
    

    case 'datetime':
    case 'date':
      return {
        // filter: "agDateColumnFilter",
        cellDataType: "date",
        valueFormatter: stringToDateFormatter,
		
      }
      
	case 'float':
	case 'integer':
		return {
			// filter: "agNumberColumnFilter",
			cellDataType: "number",

			// optional:
			// valueFormatter: (p: ValueFormatterParams) => String(p.value),
	}

	case 'enum':
		return {
			filter: true,
			cellDataType: 'text'
		}


	case 'bool':
		return {
			cellDataType: 'boolean',
			cellRenderer: CustomCheckBox
		}

	

	default:
		return {
			cellDataType: "text",
		}


  }
} 





const getPatientColDefs = (): ColDef[] => {

    const colDefs: ColDef[] = [
		{
			headerName: 'PIZ',
			field: 'patient.primary_hospital_id',
			colId: 'patient.primary_hospital_id',
			filter: true,
			filterParams: { buttons: ['apply', 'reset'] },
			minWidth: 100,
			cellDataType: "text",
			context: {
				backendFieldType: FieldTypes.String
			}
		},
		{
			headerName: 'First Name',
			field: 'patient.first_name',
			colId: 'patient.first_name',
			filter: true,
			filterParams: { buttons: ['apply', 'reset' ] },
			cellDataType: "text",
			context: {
				backendFieldType: FieldTypes.String
			}
		},
		{
			headerName: 'Last Name',
			field: 'patient.last_name',
			colId: 'patient.last_name',
			filter: true,
			filterParams: { buttons: ['apply', 'reset'] },
			cellDataType: "text",
			context: {
				backendFieldType: FieldTypes.String
			}
		},
		{
			headerName: 'Date of Birth',
			field: 'patient.date_of_birth',
			colId: 'patient.date_of_birth',
			filter: true,
			cellDataType: "date",
			valueFormatter: stringToDateFormatter,
			filterParams: { buttons: ['apply', 'reset'] },
			context: {
				backendFieldType: FieldTypes.Date
			}
		},
		{
			headerName: 'Sex',
			field: 'patient.sex',
			colId: 'patient.sex',
			filter: true,
			filterParams: { buttons: ['apply', 'reset'] },
			cellDataType: "text",
			context: {
				backendFieldType: FieldTypes.String
			}
		},
    ]

    return colDefs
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
