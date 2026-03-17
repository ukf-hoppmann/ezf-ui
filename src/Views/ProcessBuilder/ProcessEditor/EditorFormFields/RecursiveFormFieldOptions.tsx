import { AccountTree } from "@mui/icons-material"
import { Button, IconButton } from "@mui/material"
import { createNewForm } from "../../../../Redux/Entities/ProcessManagerEntities"
import { useBaseOutlet } from "../../../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider"
import { useProcessEditorContext } from "../../ProcessBuilderUtils"
import { SingleFormeditor } from "../SingleFormEditor"



interface FormRecursionEditProps {
}

export function FormRecursionEdit (props: FormRecursionEditProps) {

    const {setBaseContent} = useBaseOutlet()
    const {updateForm} = useProcessEditorContext()

    return (
        <>
            <IconButton
                onClick={() => {
                    const newForm = createNewForm()
                    updateForm({updatedForm: newForm, switchToNewForm: true, removeForm: false})
                    setBaseContent(<RecursiveFormFieldOptions />)
                }}
            >

                


                <AccountTree fontSize="large" />
            </IconButton>
        </>
    )
}



interface RecursiveFormFieldOptionsProps {
    // curForm: IForm
}

function RecursiveFormFieldOptions(props: RecursiveFormFieldOptionsProps) {

    const {setBaseContent} = useBaseOutlet()
    const {curForm} = useProcessEditorContext()

    return (
        <>
            <h1>Inner form</h1>
            <Button 
                variant="contained" 
                color="primary" 
                onClick={() => setBaseContent(null)}
                children={"Implement me!"}
                />
            <SingleFormeditor 
                curForm={curForm}
                updateForm={(args) => console.log(args)}
                processTemplate={null as any}
                removeField={() => {}}
                moveFieldToForm={() => {}}
            />
        </>
    )
}