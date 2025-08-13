import { Grid2 } from "@mui/material";
import { IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import ProcessSelections from "./ProcessSelections/ProcessSelctions";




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
                <ProcessSelections 
                    curProcess={curProcess}
                    curForm={curForm}
                    setProcessTemplate={setProcessTemplate}
                    setCurForm={setCurForm}
                />
                {/* <TemplateLoader setProcessTemplate={setProcessTemplate}/> */}

        </Grid2>
    )


}