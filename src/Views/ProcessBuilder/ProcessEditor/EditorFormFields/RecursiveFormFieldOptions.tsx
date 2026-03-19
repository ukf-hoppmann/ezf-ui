import { AccountTree } from "@mui/icons-material"
import { Button, Grid, IconButton, Stack } from "@mui/material"
import { IFormField } from "../../../../Redux/Entities/ProcessManagerEntities"
import { useBaseOutlet } from "../../../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider"
import { useProcessBuilderContext } from "../../ProcessBuilderContext"
import { SingleFormeditor } from "../SingleFormEditor"
import { useEffect } from "react"



interface FormRecursionEditProps {
    curField: IFormField
}

export function FormRecursionEdit (props: FormRecursionEditProps) {

    const {curField} = props
    const {setBaseContent} = useBaseOutlet()
    const {openChildForm, curFormTemplate} = useProcessBuilderContext()


    return (
        <>
            <IconButton
                onClick={() => {
                    openChildForm({parentFormId: curFormTemplate?.form_id ?? "", parentFieldId: curField.field_id})
                    setBaseContent(<RecursiveFormFieldOptions curField={curField} />)
                }}
            >
                <AccountTree fontSize="large" />
            </IconButton>
        </>
    )
}




function RecursiveFormFieldOptions({curField}: FormRecursionEditProps) {

    const {setBaseContent} = useBaseOutlet()
    const {curFormTemplate, closeCurrentForm, navigationStack} = useProcessBuilderContext()
    
    useEffect(() => {
        console.log("NavigationStack: ", navigationStack);
        
    }, [navigationStack]);


    const onBackButtonClick = () => {
        closeCurrentForm()
    }


    return (
        <>
            <h1>{"Form field: " + curField.field_label}</h1>
            
            <SingleFormeditor />

            <Stack direction="row" spacing={2} justifyContent="left" style={{marginTop: "10px"}}>
                            <Button
                variant="contained" 
                color="primary" 
                onClick={() => {
                    onBackButtonClick()
                }}
                children={"Close Child Form"}
            />

            <Button
                variant="contained" 
                color="primary" 
                onClick={() => {
                    onBackButtonClick()
                }}
                children={"Save and Close"}
            />
            </Stack>

        </>
    )
}