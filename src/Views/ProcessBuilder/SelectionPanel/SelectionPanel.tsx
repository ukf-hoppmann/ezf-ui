import { LabelImportant } from "@mui/icons-material";
import { Divider, FormControlLabel, Grid2 } from "@mui/material";
import { IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import FieldChooser from "./FieldSelections/FieldSelectionsMainView";
import FormSelections from "./FormSelections/FormSelectionsMainView";
import ProcessSelections from "./ProcessSelections/ProcessSelctions";
import { SaveTemplateButton } from "../SaveTemplateButton";




interface ISelectionPanelProps {
    curProcess: IProcess;
    setProcessTemplate: (template: IProcess) => void;
    curForm: IForm;
    // setCurForm: (form: IForm) => void;
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean}) => void
}


export default function SelectionPanel(props: ISelectionPanelProps) {

    const { setProcessTemplate, curProcess, curForm, updateForm } = props;



    // I BREAK:
    //     probalby the setCurForm should be replaced with updateForm
    //     further make the removed form be reactivatable in the removed elements tab



    return (
        <Grid2
            container
            spacing={1}
            justifyContent={'center'}
            alignItems={'center'}
        >

            <Grid2 size={11}
                children={<FormControlLabel
                    label={'Process'}
                    control={<LabelImportant />}
                />}
            />

            <ProcessSelections 
                setProcessTemplate={setProcessTemplate}
                curProcessTemplate={curProcess}
            />

            <Grid2 size={12} children={<Divider />} />
            
            <FormSelections 
                setProcessTemplate={setProcessTemplate}
                updateForm={updateForm}
                curForm={curForm}
                curProcess={curProcess}
            />

            <Grid2 size={12} children={<Divider />} />

            <FieldChooser />

            <Grid2 size={12} children={<Divider />} />
            <SaveTemplateButton templateData={curProcess} />

        </Grid2>
    )


}