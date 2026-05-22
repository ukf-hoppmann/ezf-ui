/**
 * Renders a preview of a process form, including a stepper for navigating between forms
 * and the form fields for the currently selected form. Allows updating and persisting field values.
 *
 * @component
 * @param {IProcessPreviewProps} props - The props for the ProcessPreview component.
 * @param {IProcess} props.processTemplate - The process template containing forms and metadata.
 * @param {IForm} props.curForm - The currently selected form to preview and edit.
 * @param {(form: IForm) => void} props.changeForm - Callback to update the currently selected form.
 *
 * @returns {JSX.Element} The rendered process preview component.
 */


import { Divider, Grid, Stack, TextField, Tooltip } from "@mui/material";
import { useTranslation } from "react-i18next";
import { IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { useProcessBuilderContext } from "../ProcessBuilderContext/ProcessBuilderContext";
import { SingleFormEditor } from "./SingleFormEditor";
import { NamedOutlet } from "../../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider";
import { ProcessEditorStepperComponent } from "./ProcessEditorStepper";


export default function ProcessEditor() {
    const {processTemplate, setProcessTemplate} = useProcessBuilderContext()
    const { t } = useTranslation();

    return (
            <Stack spacing={2} sx={{ minHeight: '500px'}}>
                <Tooltip title={t("builder.editorLabelFields.process.tooltip")} placement="bottom-start" arrow>
                    <TextField
                        label={t("builder.editorLabelFields.process.label")}
                        onChange={(e) => {
                            const procTempCopy: IProcess = { ...processTemplate, process_name: e.target.value }
                            setProcessTemplate(procTempCopy)
                        }}
                        variant="standard"
                        value={processTemplate.process_name}
                    />
                </Tooltip>
                
                <ProcessEditorStepperComponent />
                
                <Divider />
                <Grid container>
                    <Grid size={6}>
                        <SingleFormEditor />
                    </Grid>


                    <Grid size={5}>
                        <NamedOutlet 
                            name="sideView" 
                            fallback={null}
                        />
                        
                    </Grid>

                </Grid>
            </Stack>
    );
}








