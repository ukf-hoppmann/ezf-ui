import { createContext, useContext, useState } from "react"
import { IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities"
import { initProcess } from "./ProcessBuilderMainView"
import { setCurForm } from "../../Redux/Api/PatientManager/PatientManagerSlice"


// I BREAK:
// IT MIGHT BE WORTH RESTRUCTURING EVERYTHING IN A CONTEXT PROVIDER TO AVOID PROPS DRILLING, ESPECIALLY WITH THE RECURSIVE FORMS, WHICH REQUIRE DEEP NESTING OF PROPS OTHERWISE. THIS WOULD ALSO MAKE THE CODE CLEANER AND MORE MAINTAINABLE IN THE LONG RUN.



type ProcessBuilderContextType = {
    curForm: IForm
    setCurForm: (value: IForm) => void
    processTemplate: IProcess
    modifyTemplate: (newTemplate: IProcess) => void
    modifyCurForm: (newForm: IForm) => void
    moveFieldToForm: (destFormId: string, origFormId: string, curField: IFormField) => void
}

const ProcessBuilderContext = createContext<ProcessBuilderContextType | null>(null)

export function ProcessBuilderProvider({ children }: { children: React.ReactNode }) {

    const [processTemplate, setProcessTemplate] = useState<IProcess>(initProcess());
    // setCurForm should NOT be used in this context if the template should also be updated.
    // Rather the function updateForm does update the template and the curForm
    // const [curForm, _setCurForm] = useState<IForm>(processTemplate.forms[0]);
    const [formStack, setFormStack] = useState<IForm[]>([processTemplate.forms[0]])




    // getting the current form
    const getCurForm = (): IForm => {
        return formStack[formStack.length - 1]
    }
    // update the current form 
    // -> Replace the form in the list with the updated one
    const updateCurForm = (updateForm: IForm) => {
        setFormStack((prevStack) => {
            const lastForm = prevStack[prevStack.length - 1];
            if (lastForm.form_id === updateForm.form_id) {
                // Replace the last form with the updated form
                return [...prevStack.slice(0, -1), updateForm];
            } else {
                console.warn("updateCurForm: The last form in formStack does not match updateForm.form_id");
                return prevStack;
            }
        });
    }




    // function for moving fields between forms
    const moveFieldToForm = (destFormId: string, origFormId: string, curField: IFormField) => {
        setProcessTemplate((prev: IProcess) => {
            const next = structuredClone(prev)
            let origForm = next.forms.find(form => form.form_id === origFormId)
            let destForm = next.forms.find(form => form.form_id === destFormId)
            if (!origForm || !destForm) return prev

            origForm.form_fields = origForm.form_fields?.filter(field => field.field_id !== curField.field_id)
            destForm.form_fields?.push(curField)

            if (getCurForm().form_id === destFormId) {
                updateCurForm(destForm)
            }

            return next
        })
    }



    return (
        <ProcessBuilderContext.Provider value={{ 
            curForm: getCurForm(), 
            setCurForm: updateCurForm, 
            processTemplate: processTemplate, 
            modifyTemplate: setProcessTemplate, 
            modifyCurForm: updateCurForm, 
            moveFieldToForm: moveFieldToForm }}>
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
    const { processTemplate, modifyTemplate } = useProcessBuilderContext()

    return {
        processTemplate,
        modifyTemplate
    }
}

export function useCurFormContext() {
    const { curForm, setCurForm, modifyCurForm } = useProcessBuilderContext()

    return {
        curForm,
        setCurForm,
        modifyCurForm
    }
}
