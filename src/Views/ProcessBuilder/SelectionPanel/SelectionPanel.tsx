import { LabelImportant } from "@mui/icons-material";
import { Divider, FormControlLabel, Grid } from "@mui/material";
import { IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import FieldChooser from "./FieldSelections/FieldSelectionsMainView";
import FormSelections from "./FormSelections/FormSelectionsMainView";
import ProcessSelections from "./ProcessSelections/ProcessSelctions";
import { PreviewTemplateButton } from "../PreviewButton";
import { SaveTemplateButton } from "../SaveTemplateButton";




interface ISelectionPanelProps {
    curProcess: IProcess;
    setProcessTemplate: (template: IProcess) => void;
    curForm: IForm;
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
    isPreview: boolean;
    setIsPreview: (isPreview: boolean) => void;
}


export default function SelectionPanel(props: ISelectionPanelProps) {

    const { setProcessTemplate, curProcess, curForm, updateForm, isPreview, setIsPreview } = props;

    return (
        <Grid
            container
            spacing={1}
            justifyContent={'center'}
            alignItems={'center'}
        >

            

            <Grid size={12}
                children={<FormControlLabel
                    label={'Process'}
                    control={<LabelImportant />}
                />}
            />

            <ProcessSelections
                setProcessTemplate={setProcessTemplate}
            />



            <Grid size={12} children={<Divider />} />
            
            <FormSelections 
                setProcessTemplate={setProcessTemplate}
                updateForm={updateForm}
                curForm={curForm}
                curProcess={curProcess}
            />

            <Grid size={12} children={<Divider />} />

            <FieldChooser />

            <Grid size={12} children={<Divider />} />

            <Grid size={12} >
                <PreviewTemplateButton isPreview={isPreview} setIsPreview={setIsPreview} />
            </Grid>
            
            <Grid size={12} >
                <SaveTemplateButton templateData={curProcess} />
            </Grid>
            
            

        </Grid>
    )


}