import { LabelImportant } from "@mui/icons-material";
import { Divider, FormControlLabel, Grid2 } from "@mui/material";
import { IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import FieldChooser from "./FieldSelections/FieldSelectionsMainView";
import FormSelections from "./FormSelections/FormSelections";
import ProcessSelections from "./ProcessSelections/ProcessSelctions";
import { SaveTemplateButton } from "../SaveTemplateButton";




interface ISelectionPanelProps {
    curProcess: IProcess;
    setProcessTemplate: (template: IProcess) => void;
    curForm: IForm;
    setCurForm: (form: IForm) => void;
}


export default function SelectionPanel(props: ISelectionPanelProps) {

    const { setProcessTemplate, curProcess, curForm, setCurForm } = props;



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
                setCurForm={setCurForm}
                curProcessTemplate={curProcess}
            />

            <Grid2 size={12} children={<Divider />} />
            
            <FormSelections 
                setProcessTemplate={setProcessTemplate}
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