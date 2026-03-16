import { AccountTree, FastForward, SingleBed, Upcoming } from "@mui/icons-material"
import { Button, IconButton } from "@mui/material"
import { useBaseOutlet } from "../../../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider"
import { createNewForm, IForm } from "../../../../Redux/Entities/ProcessManagerEntities"
import { SingleFormeditor } from "../SingleFormEditor"



interface FormRecursionEditProps {
}

export function FormRecursionEdit (props: FormRecursionEditProps) {


    return (
        <>
            <IconButton
            >

                


                <AccountTree fontSize="large" />
            </IconButton>
        </>
    )
}



interface RecursiveFormFieldOptionsProps {
    updateRecursiveForm: (form: IForm) => void
}

function RecursiveFormFieldOptions(props: RecursiveFormFieldOptionsProps) {

    const {setBaseContent, clearBaseContent} = useBaseOutlet()

    const newForm = createNewForm()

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
                curForm={newForm}
                updateForm={(args) => console.log(args)}
                processTemplate={null as any}
                removeField={() => {}}
                moveFieldToForm={() => {}}
            />
        </>
    )
}