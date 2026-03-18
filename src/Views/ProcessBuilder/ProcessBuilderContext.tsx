import { createContext, useContext, useState } from "react"
import { IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities"
import { initProcess } from "./ProcessBuilderMainView"
import logger from "../../General/Logging/logger"
import { removeFormById, replaceFormById, sortAndReassignForms } from "./ProcessBuilderUtils"


// I BREAK:
// IT MIGHT BE WORTH RESTRUCTURING EVERYTHING IN A CONTEXT PROVIDER TO AVOID PROPS DRILLING, ESPECIALLY WITH THE RECURSIVE FORMS, WHICH REQUIRE DEEP NESTING OF PROPS OTHERWISE. THIS WOULD ALSO MAKE THE CODE CLEANER AND MORE MAINTAINABLE IN THE LONG RUN.



//////////////////////////////////////////////////////////////
//////// Context and provider for the process builder ////////
//////////////////////////////////////////////////////////////

type ProcessBuilderContextType = {
    // process management
    processTemplate: IProcess
    setProcessTemplate: (template: IProcess) => void

    // form management
    curForm: IForm
    setCurForm: (value: IForm) => void
    moveFieldToForm: (destFormId: string, origFormId: string, curField: IFormField) => void
    removeField: (fieldToRemove: IFormField) => void
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
    updateFormFromRecursiveField: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
    persistField: (newField: IFormField) => void
    changeForm: (nextForm: IForm) => void
    persistForm: (updatedForm: IForm) => void
    removeForm: (formToRemove: IForm) => void


    // other state management
    isPreview: boolean
    setIsPreview: (isPreview: boolean) => void
}


const ProcessBuilderContext = createContext<ProcessBuilderContextType | null>(null)



////////////////////////////////////////////////////////////////
//////// Implementation of the provider functionalities ////////
////////////////////////////////////////////////////////////////

export function ProcessBuilderProvider({ children }: { children: React.ReactNode }) {

    const [isPreview, setIsPreview] = useState<boolean>(false);
    const [processTemplate, setProcessTemplate] = useState<IProcess>(initProcess());
    // setCurForm should NOT be used in this context if the template should also be updated.
    // Rather the function updateForm does update the template and the curForm
    const [curForm, setCurForm] = useState<IForm>(processTemplate.forms[0]);
    // const [formStack, setFormStack] = useState<IForm[]>([processTemplate.forms[0]])





    /////////////////////
    //// field level ////
    /////////////////////

    // function for persisting a field in the current form 
    const persistField =(newField: IFormField) => {
        const curFormCopy = { ...curForm }
        curFormCopy.form_fields = curFormCopy.form_fields?.map(field => field.field_id === newField.field_id ? newField : field);
        setCurForm(curFormCopy);
    }



    // function for removing a field from the current form
    // it needs to be discriminated between fields with an active flag (already existing in DB)
    // and fields with active = null -> those are newly added and can be thrown away savely
    const removeField = (fieldToRemove: IFormField) => {
        let curFormCopy = structuredClone(curForm)
        logger({
            element: "ProcessBuilderMainView.removeField",
            message: "Removing field: " + fieldToRemove.field_label + " from form: " + curForm.form_name,
        })
        
        if (fieldToRemove.active === null) {
            curFormCopy.form_fields = curFormCopy.form_fields?.filter(f => f.field_id !== fieldToRemove.field_id)
        } else {

            curFormCopy.form_fields?.forEach(field => {
                if (field.field_id === fieldToRemove.field_id){
                    field.active = false
                }
            })
        }
        setCurForm(curFormCopy)
    }


    /// function for moving fields between forms
    const moveFieldToForm = (destFormId: string, origFormId: string, curField: IFormField) => {
        setProcessTemplate((prev: IProcess) => {
            const next = structuredClone(prev)
            let origForm = next.forms.find(form => form.form_id === origFormId)
            let destForm = next.forms.find(form => form.form_id === destFormId)
            if (!origForm || !destForm) return prev

            origForm.form_fields = origForm.form_fields?.filter(field => field.field_id !== curField.field_id)
            destForm.form_fields?.push(curField)

            if (curForm.form_id === destFormId) {
                setCurForm(destForm)
            } else if (curForm.form_id === origFormId) {
                setCurForm(origForm)
            }

            return next
        })
    }





    //////////////////////////////////////
    //////// form level functions ////////
    //////////////////////////////////////


    


    
    //// this function persists a form in the process template
    //// if the flag is set it removes the form from the template instead
    // const persistOrRemoveForm = (updatedForm: IForm, removeForm: boolean) => {
    //     let processTemplateCopy = structuredClone(processTemplate);
    //     if (removeForm) {
    //         processTemplateCopy = removeFormById({process: processTemplateCopy, formId: updatedForm.form_id})
    //     } else {
    //         processTemplateCopy = replaceFormById({process: processTemplateCopy, formToReplace: updatedForm})
    //         processTemplateCopy.forms = sortAndReassignForms(processTemplateCopy.forms);
    //     }
    //     setProcessTemplate(processTemplateCopy);
    // }

    const removeForm = (formToRemove: IForm) => {
        let processTemplateCopy = structuredClone(processTemplate);
        processTemplateCopy = removeFormById({process: processTemplateCopy, formId: formToRemove.form_id})
        setProcessTemplate(processTemplateCopy);
    }


    // this function only persists the form in the process template, but does not change the current form
    const persistForm = (updatedForm: IForm) => {
        let processTemplateCopy = structuredClone(processTemplate);
        processTemplateCopy = replaceFormById({process: processTemplateCopy, formToReplace: updatedForm})
        processTemplateCopy.forms = sortAndReassignForms(processTemplateCopy.forms);
        if (curForm.form_id === updatedForm.form_id) {
            setCurForm(updatedForm);
        }
        setProcessTemplate(processTemplateCopy);
    }


    //// This function handles the logic for changing the current form
    //// first it persists the current form in the process template
    //// it then changes the current form to the new form
    const changeForm = (nextForm: IForm) => {
        persistForm(curForm);
        setCurForm(nextForm);
    }




    // Updates a form and persists it in the process
    // if the switchToNewForm option is chosen or it is the current form curForm is updated too
    const updateForm = ({updatedForm, switchToNewForm, removeForm}: {updatedForm: IForm, switchToNewForm: boolean | null, removeForm: boolean}) => {
        let processTemplateCopy = structuredClone(processTemplate);
        
        if (removeForm) {
            processTemplateCopy = removeFormById({process: processTemplateCopy, formId: updatedForm.form_id})
        } else {
            processTemplateCopy = replaceFormById({process: processTemplateCopy, formToReplace: updatedForm})
            processTemplateCopy.forms = sortAndReassignForms(processTemplateCopy.forms);
        }
        setProcessTemplate(processTemplateCopy);
        
        // Ensure curForm reflects the latest updated form
        // Update when we explicitly want to switch OR when the updated form is the current one
        if (switchToNewForm === true || updatedForm.form_id === curForm.form_id) {
            setCurForm(updatedForm);
        }
    }




    // Update a form from a recursive form field.
    // This needs to be handles differently, because it is not part of the main form list
    // and needs only be updated in the recursive form field 
    const updateFormFromRecursiveField = ({updatedForm}: {updatedForm: IForm}) => {

        if (updatedForm.form_id === curForm.form_id) {
            setCurForm(updatedForm);
        }
    }








    return (
        <ProcessBuilderContext.Provider 
            value={{ 
                // template management
                processTemplate: processTemplate, 
                setProcessTemplate: setProcessTemplate,

                // form management
                curForm: curForm, 
                setCurForm: setCurForm, 
                moveFieldToForm: moveFieldToForm,
                removeField: removeField,
                updateForm: updateForm,
                updateFormFromRecursiveField: updateFormFromRecursiveField,
                persistField: persistField,
                changeForm: changeForm,
                persistForm: persistForm,
                removeForm: removeForm,

                // other state management
                isPreview: isPreview,
                setIsPreview: setIsPreview
            }}
        >
            {children}
        </ProcessBuilderContext.Provider>
    )
}




// Base hook containing everything
function useProcessBuilderContext() {
    const context = useContext(ProcessBuilderContext)

    if (!context) {
        throw new Error("useProcessBuilderContext must be used within ProcessBuilderProvider")
    }
    return context
}




//////// specific hooks for different values in the context to avoid unnecessary re-renders of components that only use one value from the context ////////


export function useProcessTemplateContext() {
    const { processTemplate, setProcessTemplate } = useProcessBuilderContext()

    return {
        processTemplate,
        setProcessTemplate
    }
}

export function useFormTemplateContext() {
    const { curForm, setCurForm, moveFieldToForm, removeField, persistField, persistForm, removeForm, changeForm, updateForm, updateFormFromRecursiveField } = useProcessBuilderContext()

    return {
        curForm,
        setCurForm,
        moveFieldToForm,
        removeField,
        persistField,
        persistForm,
        removeForm,
        changeForm,
        updateForm,
    }
}

export function useFieldTemplateContext() {
    const { persistField, removeField, moveFieldToForm } = useProcessBuilderContext()
    
    return {
        persistField,
        removeField,
        moveFieldToForm
    }

}


export function usePreviewContext() {
    const { isPreview, setIsPreview } = useProcessBuilderContext()

    return {
        isPreview,
        setIsPreview
    }
}

