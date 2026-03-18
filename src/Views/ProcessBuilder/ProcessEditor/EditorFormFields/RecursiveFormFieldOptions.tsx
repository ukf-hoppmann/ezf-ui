import { AccountTree } from "@mui/icons-material"
import { Button, IconButton } from "@mui/material"
import { createNewForm, IFormField } from "../../../../Redux/Entities/ProcessManagerEntities"
import { useBaseOutlet } from "../../../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider"
import { SingleFormeditor } from "../SingleFormEditor"
import { useFormTemplateContext, useRecursiveFieldContext } from "../../ProcessBuilderContext"



interface FormRecursionEditProps {
    curField: IFormField
}

export function FormRecursionEdit (props: FormRecursionEditProps) {

    const {curField} = props
    const {setBaseContent} = useBaseOutlet()
    const {curFormTemplate, setCurFormTemplate} = useFormTemplateContext()
    const {getLastElement, pushToLastElements, removeLastElement} = useRecursiveFieldContext()

    return (
        <>
            <IconButton
                onClick={() => {
                    pushToLastElements(curFormTemplate)
                    setCurFormTemplate(createNewForm())
                    setBaseContent(<RecursiveFormFieldOptions />)


                    // console.log(curField);
                    // const newForm = createNewForm()
                    // curField.child_form = newForm
                    // console.log("Enhanced field:", curField);
                    // setCurFormTemplate(newForm)
                    // setBaseContent(<RecursiveFormFieldOptions />)
                }}
            >

                <AccountTree fontSize="large" />
            </IconButton>
        </>
    )
}




function RecursiveFormFieldOptions() {

    const {setBaseContent} = useBaseOutlet()
    const {curFormTemplate} = useFormTemplateContext()
    const {getLastElement} = useRecursiveFieldContext()


    console.log("DA GUGSTE WAT");
    console.log(curFormTemplate);
    
    

    const onBackButtonClick = () => {
        console.log("Back button clicked");
        console.log("curFormTemplate:", curFormTemplate);
        console.log("getLastElement:", getLastElement);
        
        
    }


    return (
        <>
            <h1>{curFormTemplate.form_label}</h1>
            
            <SingleFormeditor />

            <Button 
                variant="contained" 
                color="primary" 
                onClick={() => {
                    onBackButtonClick()
                    // updateForm({updatedForm: curForm, switchToNewForm: false, removeForm: false})
                    setBaseContent(null)
                }}
                children={"Implement me!"}
            />
        </>
    )
}