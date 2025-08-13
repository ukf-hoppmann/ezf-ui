import { DndContext, DragEndEvent } from "@dnd-kit/core"; // Assuming you are using DnD Kit for drag-and-drop functionality
import { Grid2, Paper } from "@mui/material";
import { JSX, useEffect, useState } from "react";
import { v4 as uuidv4 } from 'uuid';
import { IConfirmationModalInfo } from "../../Redux/Entities/ModalEntities";
import { createNewForm, createNewProcess, IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { confirmationModalThunkWithBody } from "../../Redux/LoggingAndUserinteractions/ModalThunk";
import { AppDispatch, useAppDispatch } from "../../Redux/ReduxStore";
import ProcessPreview from "./ProcessPreview/ProcessPreview";
import RemovedElementsView from "./RemovedElements/RemovedElementsMainView";
import SelectionPanel from "./SelectionPanel/SelectionPanel";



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
    // setCurForm should not be used in this context. Rather the function updateForm should be applied
    // Just setting the curForm does not update the template. updateForm does update the template
    const [curForm, setCurForm] = useState<IForm>(processTemplate.forms[0]);
    const dispatch = useAppDispatch()


    // if template gets updated, check if there is no curForm or if curForm does not exist in template if so set new curForm
    useEffect(() => {
        const formIsInTemplate = processTemplate.forms.includes(curForm)
        if (processTemplate && (!!!curForm || !!!formIsInTemplate)) {
            setCurForm(processTemplate.forms[0]);
        }
    }, [processTemplate]);



    /// function for moving fields between forms
    const moveFieldToForm = (newFormId: string, curField: IFormField) => {
        let updatedCurForm = structuredClone(curForm)
        updatedCurForm.form_fields = curForm.form_fields?.filter(field => field.field_id !== curField.field_id)
        
        let newForm = processTemplate.forms.find(form => form.form_id === newFormId)
        if (newForm) {
            newForm?.form_fields?.push(curField)
            updateForm({updatedForm: newForm, switchToNewForm: false})
            updateForm({updatedForm: updatedCurForm, switchToNewForm: false})
        }
    }



    // function for easily remove a field
    // it needs to be discriminated between fields with an active flag (already existing in DB)
    // and fields with avtive = null -> those are newly added and can be thrown away savely
    const removeField = (fieldToRemove: IFormField) => {
        let curFormCopy = structuredClone(curForm)
        if (fieldToRemove.active == null) {
            curFormCopy.form_fields = curFormCopy.form_fields?.filter(f => f.field_id !== fieldToRemove.field_id)
        } else {

            curFormCopy.form_fields?.forEach(field => {
                if (field.field_id === fieldToRemove.field_id){
                    field.active = false
                }
            })
        }
        updateForm({updatedForm: curFormCopy, switchToNewForm: false} )
    }


    // Updates a form and persists it in the process
    // if the switchToNewForm option is chosen or it is the current form curForm is updated too
    const updateForm = ({updatedForm, switchToNewForm}: {updatedForm: IForm, switchToNewForm: boolean}) => {
        let processTemplateCopy = structuredClone(processTemplate);
        processTemplateCopy.forms = processTemplate.forms?.map(f => f.form_id === updatedForm.form_id ? updatedForm : f) || [updatedForm];
        setProcessTemplate(processTemplateCopy);

        if (updatedForm.form_id === curForm.form_id || switchToNewForm) {
            setCurForm(updatedForm)
        }
    }


    // Handle drag and drop events
    // On drag release the createFiledRelease will be executed in order to generate a new field
    // further the ConfirmationModal is used in order to gather the missing informations

    const onDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        if (!curForm || !over ) {
            console.warn("Drag ended without a valid form or over element.");
            return;
        }

        if (active.id.toString().startsWith("NewField_")){
            await addNewField({
                active,
                curForm,
                over,
                updateForm,
                dispatch
            })
        } else if (active.id.toString().startsWith("RemovedField_")) {
            await reactivateField({
                active,
                updateForm,
                curForm
            })
        }
    }




    return (
        <DndContext 
            onDragEnd={onDragEnd}
        >
            
            <Grid2 container spacing={2} sx={{ my: 5 }}>

                <Grid2 size={2} >
                    <Paper sx={{p: 2, height: "100%"}}>
                        <SelectionPanel
                            setProcessTemplate={setProcessTemplate}
                            curProcess={processTemplate}
                            curForm={curForm}
                            setCurForm={setCurForm}
                        />
                        {/* <ElementChooser setProcessTemplate={setProcessTemplate} curProcess={processTemplate} curForm={curForm} setCurForm={setCurForm} /> */}
                    </Paper>
                </Grid2>

                <Grid2 size={8} >
                    <Paper sx={{p: 2, height: "100%"}}>
                        <ProcessPreview 
                            processTemplate={processTemplate} 
                            curForm={curForm} 
                            updateForm={updateForm}
                            setProcess={setProcessTemplate} 
                            removeField={removeField}
                            moveFieldToForm={moveFieldToForm}
                        />
                    </Paper>
                </Grid2>

                <Grid2 size={2}>
                    <Paper sx={{p: 2, height: "100%"}}>
                        <RemovedElementsView curForm={curForm} />
                    </Paper>
                </Grid2>

            </Grid2>
        </DndContext>
    );
}




export interface IActiveData {
    modalBodyData: IFormField,
    modalBodyCallback: (bodyData: IFormField) => JSX.Element
}







interface IReactiveField{
    curForm: IForm
    active: DragEndEvent['active']
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean}) => void
}

async function reactivateField(props:IReactiveField) {
    const {curForm, active, updateForm} = props

    const activeData = active.data.current as IFormField

    let curFormCopy: IForm = {...curForm}
    curFormCopy.form_fields = curForm.form_fields?.map(f => f.field_id !== activeData.field_id ? f : {...f, active: true})

    updateForm({updatedForm: curFormCopy, switchToNewForm: false})
}




interface IAddNewField {
    curForm: IForm
    over: DragEndEvent['over']
    active: DragEndEvent['active']
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean}) => void
    dispatch: AppDispatch
}

async function addNewField(props: IAddNewField) {

    const {curForm, active, updateForm, dispatch} = props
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

    updateForm({updatedForm: curFormCopy, switchToNewForm: false});
}