import { AccountTree } from "@mui/icons-material"
import { Button, IconButton } from "@mui/material"
import { IFormField } from "../../../../Redux/Entities/ProcessManagerEntities"
import { useBaseOutlet } from "../../../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider"
import { useProcessBuilderContext } from "../../ProcessBuilderContext"
import { SingleFormeditor } from "../SingleFormEditor"



interface FormRecursionEditProps {
    curField: IFormField
}

export function FormRecursionEdit (props: FormRecursionEditProps) {

    const {curField} = props
    const {setBaseContent} = useBaseOutlet()
    const {openChildForm, curFormTemplate, navigationStack} = useProcessBuilderContext()


    // useEffect( () => {
    //     console.log("NavigationStack", navigationStack);
    //     console.log("Navigation stack changed, current form template:", curFormTemplate);
    // }, [navigationStack])




    return (
        <>
            <IconButton
                onClick={() => {
                    console.log("CLICK MICH");
                    console.log(curField.field_id);
                    // console.log(navigationStack);
                    openChildForm({parentFormId: curFormTemplate?.form_id ?? "", parentFieldId: curField.field_id})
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
    const {curFormTemplate, closeCurrentForm, navigationStack} = useProcessBuilderContext()
    
    console.log("Rendering RecursiveFormFieldOptions, current form template");
    

    const onBackButtonClick = () => {
        console.log("Back button clicked");
        console.log("curFormTemplate:", curFormTemplate);
        console.log(navigationStack);
        
        closeCurrentForm()
        if (navigationStack.length === 0) {
            setBaseContent(null)
        }
        // if (navigationStack.length > 0) {
        //     setBaseContent(<RecursiveFormFieldOptions />)
        // } else {
        //     setBaseContent(<SingleFormeditor />)
        // }
        
    }


    return (
        <>
            <h1>{curFormTemplate?.form_label}</h1>
            
            <SingleFormeditor />

            <Button
                variant="contained" 
                color="primary" 
                onClick={() => {
                    onBackButtonClick()
                }}
                children={"Implement me!"}
            />
        </>
    )
}