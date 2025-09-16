import { IForm, IFormField, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { ColDef } from "../../../Basics/BasicElements/BaseTable/BaseTable";


interface PrepareColumnDefinitionsProps {
    template: IProcess
}

export default function prepareColumnDefinitions({template}: PrepareColumnDefinitionsProps): ColDef[] {


  let colDefs = getPatientColDefs()
  
  
  // colDefs.push(
  //   {
  //     headerName: 'Enum A',
  //     field: '',
  //     filter: true,
  //     filterParams: { buttons: ['apply', 'reset'] },
  //     valueGetter: (params: { data: any }) => getFieldValueById(params.data, '382aac09-1298-49ef-b560-e5028fa1ad37'),
  //   } as ColDef
  // )


  console.log("TEMPLATE", template);
  template.forms.flatMap((form: IForm) => {
    console.log("FORM: ", form);
    
    form.form_fields?.map((field: IFormField) => {
      console.log("FIELD: ", field);
      const colDef = {
        headerName: field.field_label,
        valueGetter: (params: {data: IFormField}) => getFieldValueById(params.data, field.field_id),
        minWidth: 100
        
      } as ColDef
      colDefs.push(colDef)
    })
  })


    // const colDefs: ColDef[] = template.forms
    //     .flatMap((form: IForm) =>
    //         form.form_fields?.map((field: IFormField) => {
    //           // console.log(field);
    //           const colDef: ColDef = {
    //             headerName: field.field_id,
    //             field: field.field_name
    //           }
    //           return colDef
    //         } ) ?? []
    //     );
    


    // console.log("ColDefs", colDefs);
        

    // const colDefs: ColDef[] = template.forms.map((form: IForm) => {
    //     const colDefs: ColDef[]  =
    //     form.form_fields?.map((field: IFormField) => {
    //         // console.log(field.field_label);
    //         return{
    //             headerName: field.field_label,
    //             field: field.field_name
    //         } as ColDef
    //     })
    // })


    

    return colDefs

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