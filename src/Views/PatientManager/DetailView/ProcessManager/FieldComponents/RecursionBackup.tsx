/**
 * Renders a button for a recursive form field, allowing users to open a modal containing a nested form.
 *
 * @component
 * @param {IFieldProps} props - The properties for the field component.
 * @param {IFormField} props.field - The form field to render.
 * @param {(field: IFormField) => void} props.persistField - Callback to persist the field value.
 * @returns {JSX.Element} The rendered button for the recursive form field.
 */

/**
 * Opens a confirmation modal containing a nested form component.
 *
 * @async
 * @param {string} formId - The ID of the form to fetch and display.
 * @param {string} curProcessId - The current process ID.
 * @param {AppDispatch} dispatch - The Redux dispatch function.
 * @returns {Promise<void>} Resolves when the modal is opened.
 */


import { Breadcrumbs, Button, Chip, Dialog, Paper } from "@mui/material";
import { useEffect, useState } from "react";
import { IForm, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { useAppDispatch, useAppSelector } from "../../../../../Redux/ReduxStore";
import { fetchFormBuilder } from "../../../../Basics/FunctionalElements/TemplateLoader";
import FormComponent from "../FormComponents/FormComponent";



class FormRecursionCache {
    cacheMap = new Map<string, IForm[]>

    //// if cache not yet available for the given fieldId, create an empty entry
    checkCache(fieldId: string) {
        if (!!! this.cacheMap.has(fieldId))
            this.cacheMap.set(fieldId, [])
    }

    // return the cached form list for the given fieldId, or an empty list if no cache exists
    getFieldList(fieldId: string): IForm[] {
        this.checkCache(fieldId)
        return this.cacheMap.get(fieldId) ?? []
    }


    addToFieldList(fieldId: string, newForm: IForm[]) {
        this.getFieldList(fieldId)?.push(...newForm)
    }

    removeLast(fieldId: string) {
        const fieldList = this.getFieldList(fieldId)
        fieldList.pop()
    }

    removeUpwardForms(fieldId: string, formId: string) {
        const fieldList = this.getFieldList(fieldId)
        const formIndex = fieldList.findIndex(form => form.form_id === formId)
        if (formIndex !== -1) {
            fieldList.splice(formIndex)
        }
    }

    clearList(fieldId: string) {
        this.cacheMap.set(fieldId, [])
    }
}

export const formRecursionCache = new FormRecursionCache()




// I BREAK:

//     NEED TO BE TESTED IF THE CACHE WORKS PROPERLY, ESPECIALLY IN CASES OF MULTIPLE RECURSIVE FIELDS OR DEEP NESTING.


interface IFieldProps {
  field: IFormField;
//   updateFieldValue: (props: UpdateFieldValueProps) => void;
  persistField: (field: IFormField) => void;
//   persistForm: () => void;
}



export default function(props: IFieldProps) {

    const {field} = props
    const [open, setOpen] = useState(false)
    const curProcess = useAppSelector(state => state.patientManager.curProcess)
    const dispatch = useAppDispatch()

    // handle the child form chain. 
    // Needed for keeping track of the opened child forms
    const [childFormList, setChildFormList] = useState<IForm[]>([])

    const addChildForm = (newForm: IForm) => {
        setChildFormList(prevList => [...prevList, newForm])
    }

    const removeChildForm = (removeForm: IForm) => {
            setChildFormList(prevList => prevList.filter(form => form.form_id !== removeForm.form_id))
    }




    const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, '-')}`;

    const recursiveFormId = field.field_options?.[0]?.option ?? undefined
    

    const fetchNextForm = async () => {
        if (!recursiveFormId || !curProcess?.process_value_id) return

        fetchFormBuilder({
            template: false,
            pid: curProcess.process_value_id,
            fid: recursiveFormId,
            includeInactives: false
        }, dispatch).then(result => {
            if (result) {
                formRecursionCache.addToFieldList(field.field_id, [result])
            }
        })
    }
    





    // prepare button to open modal with recursive form on click
    return (
        <>
            <Button
                variant="outlined"
                data-seleniumtestid={seleniumId}
                onClick={() => {
                    fetchNextForm()
                    setOpen(formRecursionCache.getFieldList(field.field_id).length > 0)
                    // setOpen(true)
                }}
            >
                {field.field_label} 
            </Button>


            <Dialog
                open={open}
                onClose={() => formRecursionCache.removeLast(field.field_id)}    
            >
                <RecursiveFormModalHeader 
                    childFormList={childFormList}
                />
                <FormComponent
                    curForm={childFormList[childFormList.length - 1]}
                />
                <Button onClick={() => {
                    formRecursionCache.clearList(field.field_id)
                    setOpen(formRecursionCache.getFieldList(field.field_id).length > 0)
                    console.log("Field ID", field.field_id);
                    console.log("Cache", formRecursionCache);
                    
                    }}>
                    Close
                </Button>
            </Dialog>
        
        </>
    )

}





interface IRecursiveFormModalHeaderProps {
    childFormList: IForm[]
}

function RecursiveFormModalHeader(props: IRecursiveFormModalHeaderProps) {

    const {childFormList} = props
    console.log(childFormList);
    

    return (
        <>
            <Paper
                sx={{minWidth: 400}}
            >
                <Breadcrumbs aria-label="breadcrumb">
                    {childFormList.map((curForm, index) => (
                        <Chip
                            key={curForm.form_name}
                            label={index} 
                            color="primary"
                            onClick={() => console.log(index)}
                            sx={{margin: 4}}
                        />
                    ))}
                </Breadcrumbs>



            </Paper>
        </>
    )
}







