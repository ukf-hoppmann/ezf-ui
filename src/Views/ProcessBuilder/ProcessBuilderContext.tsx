import { createContext, useContext, useState } from "react"
import { IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities"
import { initProcess } from "./ProcessBuilderMainView"
import logger from "../../General/Logging/logger"
import { removeFormById, replaceFormById, sortAndReassignForms } from "./ProcessBuilderUtils"


//////////////////////////////////////////////////////////////
//////// Context and provider for the process builder ////////
//////////////////////////////////////////////////////////////

type ProcessBuilderContextType = {
    // process management
    processTemplate: IProcess
    setProcessTemplate: (template: IProcess) => void

    // form management
    curFormTemplate: IForm
    setCurFormTemplate: (value: IForm) => void
    changeForm: (nextForm: IForm) => void
    persistForm: (updatedForm: IForm) => void
    removeForm: (formToRemove: IForm) => void
    
    // field management

    moveFieldToForm: (destFormId: string, origFormId: string, curField: IFormField) => void
    removeField: (fieldToRemove: IFormField) => void
    persistField: (newField: IFormField) => void
    
    // other state management
    isPreview: boolean
    setIsPreview: (isPreview: boolean) => void
    previousElements: (IForm | IFormField)[]
    getLastElement: () => IForm | IFormField | null
    pushToLastElements: (element: IForm | IFormField) => void
    removeLastElement: () => void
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
    const [curFormTemplate, setCurFormTemplate] = useState<IForm>(processTemplate.forms[0]);
    const [recusiveFieldList, setRecursiveFieldList] = useState<IFormField[]>([])
    const [previousElements, setPreviousElements] = useState<(IForm | IFormField)[]>([])





    function getLastElement() {
        if (!previousElements || previousElements.length === 0) return null
        return previousElements[previousElements.length - 1]
    }

    function pushToLastElements(element: IForm | IFormField) {
        setPreviousElements(prev => [...(prev || []), element])
    }
    
    function removeLastElement() {
        setPreviousElements(prev => prev ? prev.slice(0, prev.length - 1) : prev)
    }



    /////////////////////
    //// field level ////
    /////////////////////


    function getCurrentRecursiveField(): IFormField | null {
        if (recusiveFieldList.length === 0) return null
        return recusiveFieldList[recusiveFieldList.length - 1]
    }

    function pushToRecursiveFieldList(field: IFormField) {
        setRecursiveFieldList(prev => [...prev, field])
    }
    
    function removeCurrentRecursiveField() {
        setRecursiveFieldList(prev => prev.slice(0, prev.length - 1))
    }


    // function for persisting a field in the current form 
    const persistField =(newField: IFormField) => {
        const curFormCopy = { ...curFormTemplate }
        curFormCopy.form_fields = curFormCopy.form_fields?.map(field => field.field_id === newField.field_id ? newField : field);
        setCurFormTemplate(curFormCopy);
    }



    // function for removing a field from the current form
    // it needs to be discriminated between fields with an active flag (already existing in DB)
    // and fields with active = null -> those are newly added and can be thrown away savely
    const removeField = (fieldToRemove: IFormField) => {
        let curFormCopy = structuredClone(curFormTemplate)
        logger({
            element: "ProcessBuilderMainView.removeField",
            message: "Removing field: " + fieldToRemove.field_label + " from form: " + curFormTemplate.form_name,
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
        setCurFormTemplate(curFormCopy)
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

            if (curFormTemplate.form_id === destFormId) {
                setCurFormTemplate(destForm)
            } else if (curFormTemplate.form_id === origFormId) {
                setCurFormTemplate(origForm)
            }

            return next
        })
    }





    //////////////////////////////////////
    //////// form level functions ////////
    //////////////////////////////////////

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
        if (curFormTemplate.form_id === updatedForm.form_id) {
            setCurFormTemplate(updatedForm);
        }
        setProcessTemplate(processTemplateCopy);
    }


    //// This function handles the logic for changing the current form
    //// first it persists the current form in the process template
    //// it then changes the current form to the new form
    const changeForm = (nextForm: IForm) => {
        persistForm(curFormTemplate);
        setCurFormTemplate(nextForm);
    }



    return (
        <ProcessBuilderContext.Provider 
            value={{ 
                // template management
                processTemplate: processTemplate, 
                setProcessTemplate: setProcessTemplate,

                // form management
                curFormTemplate: curFormTemplate, 
                setCurFormTemplate: setCurFormTemplate, 
                changeForm: changeForm,
                persistForm: persistForm,
                removeForm: removeForm,
                
                // field management
                persistField: persistField,
                removeField: removeField,
                moveFieldToForm: moveFieldToForm,

                // other state management
                isPreview: isPreview,
                setIsPreview: setIsPreview,

                // recursive field management
                previousElements: previousElements,
                getLastElement: getLastElement,
                pushToLastElements: pushToLastElements,
                removeLastElement: removeLastElement,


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
    const { curFormTemplate, setCurFormTemplate, persistForm, removeForm, changeForm } = useProcessBuilderContext()

    return {
        curFormTemplate,
        setCurFormTemplate,
        persistForm,
        removeForm,
        changeForm,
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

export function useRecursiveFieldContext() {
    const { getLastElement, pushToLastElements, removeLastElement } = useProcessBuilderContext()

    return {
        getLastElement: getLastElement(),
        pushToLastElements,
        removeLastElement
    }
}


export function usePreviewContext() {
    const { isPreview, setIsPreview } = useProcessBuilderContext()

    return {
        isPreview,
        setIsPreview
    }
}

