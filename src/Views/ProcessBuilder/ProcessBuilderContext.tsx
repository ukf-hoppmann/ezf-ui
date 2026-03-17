import { createContext, useContext, useState } from "react"
import { IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities"
import { initProcess } from "./ProcessBuilderMainView"


// I BREAK:
// IT MIGHT BE WORTH RESTRUCTURING EVERYTHING IN A CONTEXT PROVIDER TO AVOID PROPS DRILLING, ESPECIALLY WITH THE RECURSIVE FORMS, WHICH REQUIRE DEEP NESTING OF PROPS OTHERWISE. THIS WOULD ALSO MAKE THE CODE CLEANER AND MORE MAINTAINABLE IN THE LONG RUN.



type ProcessBuilderContextType = {
    // form management
    curForm: IForm
    setCurForm: (value: IForm) => void
    moveFieldToForm: (destFormId: string, origFormId: string, curField: IFormField) => void

    // process management
    processTemplate: IProcess
    setProcessTemplate: (template: IProcess) => void
}

const ProcessBuilderContext = createContext<ProcessBuilderContextType | null>(null)

export function ProcessBuilderProvider({ children }: { children: React.ReactNode }) {

    const [processTemplate, setProcessTemplate] = useState<IProcess>(initProcess());
    // setCurForm should NOT be used in this context if the template should also be updated.
    // Rather the function updateForm does update the template and the curForm
    const [curForm, setCurForm] = useState<IForm>(processTemplate.forms[0]);
    // const [formStack, setFormStack] = useState<IForm[]>([processTemplate.forms[0]])


    /// function for moving fields between forms
    const moveFieldToForm = (destFormId: string, origFormId: string, curField: IFormField) => {
        console.log("HI THERE");
        
        setProcessTemplate((prev: IProcess) => {
            const next = structuredClone(prev)
            let origForm = next.forms.find(form => form.form_id === origFormId)
            let destForm = next.forms.find(form => form.form_id === destFormId)
            if (!origForm || !destForm) return prev

            origForm.form_fields = origForm.form_fields?.filter(field => field.field_id !== curField.field_id)
            destForm.form_fields?.push(curField)

            if (curForm.form_id === destFormId) {
                setCurForm(destForm)
            }

            return next
        })
    }



    // function for moving fields between forms



    return (
        <ProcessBuilderContext.Provider 
            value={{ 
                // template management
                processTemplate: processTemplate, 
                setProcessTemplate: setProcessTemplate,

                // form management
                curForm: curForm, 
                setCurForm: setCurForm, 
                moveFieldToForm: moveFieldToForm 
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

export function useCurFormContext() {
    const { curForm, setCurForm, moveFieldToForm } = useProcessBuilderContext()

    return {
        curForm,
        setCurForm,
        moveFieldToForm
    }
}
