import { AccountTree } from "@mui/icons-material"
import { Button, IconButton } from "@mui/material"
import { createNewForm, IFormField } from "../../../../Redux/Entities/ProcessManagerEntities"
import { useBaseOutlet } from "../../../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider"
import { SingleFormeditor } from "../SingleFormEditor"
import { useFormTemplateContext } from "../../ProcessBuilderContext"



interface FormRecursionEditProps {
    curField: IFormField
}

export function FormRecursionEdit (props: FormRecursionEditProps) {

    const {curField} = props
    const {setBaseContent} = useBaseOutlet()

    return (
        <>
            <IconButton
                onClick={() => {
                    console.log(curField);
                    const newForm = createNewForm()
                    curField.child_form = newForm
                    console.log("Enhanced field:", curField);
                    setCurForm(newForm)
                    
                    setBaseContent(<RecursiveFormFieldOptions />)
                }}
            >

                <AccountTree fontSize="large" />
            </IconButton>
        </>
    )
}




function RecursiveFormFieldOptions() {

    const {setBaseContent} = useBaseOutlet()
    const {curForm} = useFormTemplateContext()
    return (
        <>
            <h1>{curForm.form_label}</h1>
            
            <SingleFormeditor />

            <Button 
                variant="contained" 
                color="primary" 
                onClick={() => {
                    // updateForm({updatedForm: curForm, switchToNewForm: false, removeForm: false})
                    setBaseContent(null)
                }}
                children={"Implement me!"}
            />
        </>
    )
}