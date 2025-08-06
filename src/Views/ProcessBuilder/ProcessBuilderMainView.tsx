import { DndContext, DragEndEvent } from "@dnd-kit/core"; // Assuming you are using DnD Kit for drag-and-drop functionality
import { Divider, Grid2 } from "@mui/material";
import { JSX, useEffect, useState } from "react";
import { IConfirmationModalInfo } from "../../Redux/Entities/ModalEntities";
import { createNewForm, createNewProcess, IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { confirmationModalThunkWithBody } from "../../Redux/LoggingAndUserinteractions/ModalThunk";
import { useAppDispatch } from "../../Redux/ReduxStore";
import ElementChooser from "./ElementChooser/ElementChooser";
import ProcessPreview from "./ProcessPreview/ProcessPreview";
import {v4 as uuidv4} from 'uuid'



export function initProcess(): IProcess {
    // Create a new process template with an empty form
    let process = createNewProcess();
    process.process_name = uuidv4()
    process.forms = [createNewForm()];
    process.forms.forEach((form, idx) => {
        form.form_position = idx;
        form.form_name = uuidv4()
    });
    return process;
}


export default function ProcessBuilderMainView() {


    const [processTemplate, setProcessTemplate] = useState<IProcess>(initProcess());
    const [curForm, setCurForm] = useState<IForm>(processTemplate.forms[0]);
    const dispatch = useAppDispatch()



    useEffect(() => {
        if (processTemplate && !!!curForm) {
            setCurForm(processTemplate.forms[0]);
        }
    }, [processTemplate]);

    // Change the current form and update the process template prior to setting it
    const changeForm = (newForm: IForm) => {
        let curProcessCopy = { ...processTemplate };
        curProcessCopy.forms = curProcessCopy.forms?.map(f => f.form_id === newForm.form_id ? newForm : f) || [newForm];
        setProcessTemplate(curProcessCopy);
        setCurForm(newForm);
    }


    // Handle drag and drop events
    // On drag release the createFiledRelease will be executed in order to generate a new field
    // further the ConfirmationModal is used in order to gather the missing informations

    const onDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        if (!curForm || !over || active.id.toString().includes("NewField")) {
            console.warn("Drag ended without a valid form or over element.");
            return;
        }

        const activeData = active.data.current as IActiveData;
        
        const confirmationObject: IConfirmationModalInfo = {
            modalHeader: "Please enter missing information",
            userMessage: "",
            alertType: undefined,
        }
        const response = await dispatch(confirmationModalThunkWithBody(confirmationObject, activeData.modalBodyCallback, activeData.modalBodyData))
        
        let curFormCopy: IForm = { ...curForm };
        if (response.buttonSelection) {
            curFormCopy.form_fields?.push(response.data as IFormField);
        }

        changeForm(curFormCopy);
    }


    return (
        <DndContext 
            onDragEnd={onDragEnd}
        >
            <Grid2 container spacing={2} sx={{ my: 5 }}>
                

                <Grid2 size={2} border={'1px red solid'}>
                    <ElementChooser setProcessTemplate={setProcessTemplate} curProcess={processTemplate} curForm={curForm} setCurForm={setCurForm} />
                </Grid2>
                <Grid2 size={8} border={'1px blue solid'}>
                    <ProcessPreview processTemplate={processTemplate} curForm={curForm} changeForm={changeForm} setProcess={setProcessTemplate}/>
                </Grid2>

            </Grid2>
        </DndContext>
    );
}



export interface IActiveData {
    modalBodyData: IFormField,
    modalBodyCallback: (bodyData: IFormField) => JSX.Element
}