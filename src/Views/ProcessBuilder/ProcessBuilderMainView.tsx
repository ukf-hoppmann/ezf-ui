import { DndContext, DragEndEvent } from "@dnd-kit/core"; // Assuming you are using DnD Kit for drag-and-drop functionality
import { Grid2, Paper } from "@mui/material";
import { JSX, useEffect, useState } from "react";
import { v4 as uuidv4 } from 'uuid';
import { IConfirmationModalInfo } from "../../Redux/Entities/ModalEntities";
import { createNewForm, createNewProcess, IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { confirmationModalThunkWithBody } from "../../Redux/LoggingAndUserinteractions/ModalThunk";
import { AppDispatch, useAppDispatch } from "../../Redux/ReduxStore";
import ProcessPreview from "./ProcessEditor/ProcessEditorMainView";
import RemovedElementsView from "./RemovedElements/RemovedElementsMainView";
import SelectionPanel from "./SelectionPanel/SelectionPanel";
import logger from "../../General/Logging/logger";
import ProcessEditor from "./ProcessEditor/ProcessEditorMainView";
import ProcessPreviewMainView from "./ProcessPreview/ProcessPreviewMainView";



export function initProcess(): IProcess {
    // Create a new process template with an empty form
    let process = createNewProcess();
    process.forms = [createNewForm()];
    process.forms.forEach((form, idx) => {
        form.form_position = idx;
        form.form_name = uuidv4()
    });
    return process;
}


export default function ProcessBuilderMainView() {


    const [processTemplate, setProcessTemplate] = useState<IProcess>(initProcess());
    // setCurForm should NOT be used in this context if the template should also be updated.
    // Rather the function updateForm does update the template and the curForm
    const [curForm, _setCurForm] = useState<IForm>(processTemplate.forms[0]);
    const dispatch = useAppDispatch()
    const [isPreview, setIsPreview] = useState<boolean>(false);


    // if template gets updated, check if there is no curForm or if curForm does not exist in template if so set new curForm
    useEffect(() => {
        const formIsInTemplate = processTemplate.forms.some(form => form.form_id === curForm?.form_id)
        if (processTemplate && (!!!curForm || !!!formIsInTemplate || curForm.active === false)) {
            const firstActiveForm = processTemplate.forms.find(form => form.active === true || form.active == null);
            if (firstActiveForm) {
                _setCurForm(firstActiveForm);
            } else {
                _setCurForm({} as IForm);
            }
        }   
    }, [processTemplate, curForm.active]);



    /// function for moving fields between forms
    const moveFieldToForm = (destFormId: string, origFormId: string, curField: IFormField) => {
        setProcessTemplate((prev: IProcess) => {
            const next = structuredClone(prev)
            let origForm = next.forms.find(form => form.form_id === origFormId)
            let destForm = next.forms.find(form => form.form_id === destFormId)
            if (!origForm || !destForm) return prev

            origForm.form_fields = origForm.form_fields?.filter(field => field.field_id !== curField.field_id)
            destForm.form_fields?.push(curField)

            if (curForm.form_id === destFormId) {
                _setCurForm(destForm)
            }

            return next
        })
    }



    // function for easily remove a field
    // it needs to be discriminated between fields with an active flag (already existing in DB)
    // and fields with avtive = null -> those are newly added and can be thrown away savely
    const removeField = (fieldToRemove: IFormField) => {
        let curFormCopy = structuredClone(curForm)
        logger({
            element: "ProcessBuilderMainView.removeField",
            message: "Removing field: " + fieldToRemove.field_label + " from form: " + curForm.form_name,
        })
        
        if (fieldToRemove.active === null) {
            curFormCopy.form_fields = curFormCopy.form_fields?.filter(f => f.field_id !== fieldToRemove.field_id)
        } else {

            curFormCopy.form_fields?.forEach(field => {
                if (field.field_id === fieldToRemove.field_id){
                    field.active = false
                }
            })
        }
        updateForm({updatedForm: curFormCopy, switchToNewForm: true, removeForm: false} )
    }


    // Updates a form and persists it in the process
    // if the switchToNewForm option is chosen or it is the current form curForm is updated too
    const updateForm = ({updatedForm, switchToNewForm, removeForm}: {updatedForm: IForm, switchToNewForm: boolean | null, removeForm: boolean}) => {
        let processTemplateCopy = structuredClone(processTemplate);

        if (removeForm) {

            processTemplateCopy.forms = processTemplate.forms?.filter(f => f.form_id !== updatedForm.form_id) || [];
            processTemplateCopy.forms = sortAndReassignForms(processTemplateCopy.forms);
        } else {
            processTemplateCopy.forms = processTemplate.forms?.map(f => f.form_id === updatedForm.form_id ? updatedForm : f) || [updatedForm];
            processTemplateCopy.forms = sortAndReassignForms(processTemplateCopy.forms);
        }
        setProcessTemplate(processTemplateCopy);

        // Ensure curForm reflects the latest updated form
        // Update when we explicitly want to switch OR when the updated form is the current one
        if (switchToNewForm === true || updatedForm.form_id === curForm.form_id) {
            _setCurForm(updatedForm);
        }
    }


    // Handle drag and drop events
    // On drag release the createFiledRelease will be executed in order to generate a new field
    // further the ConfirmationModal is used in order to gather the missing informations

    const onDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        // console.log(""Drag End Event:, event);
        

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
                curForm,
                curProcess: processTemplate,
                moveFieldToForm
            })
        } else if (active.id.toString().startsWith("RemovedForm_")) {
            // Reactivate entire form
            const activeData = active.data.current as IForm;
            const formToReactivate = processTemplate.forms.find(f => f.form_id === activeData.form_id);
            if (formToReactivate) {
                const updatedForm = { ...formToReactivate, active: true };
                updateForm({ updatedForm, switchToNewForm: true, removeForm: false });
            }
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
                            updateForm={updateForm}
                            isPreview={isPreview}
                            setIsPreview={setIsPreview}
                        />
                    </Paper>
                </Grid2>

                <Grid2 size={8} >
                    <Paper sx={{p: 2, height: "100%"}}>
                        {
                            isPreview ?
                            <ProcessPreviewMainView
                                processTemplate={processTemplate} 
                                curForm={curForm} 
                                updateForm={updateForm}
                            />
                            :
                            <ProcessEditor 
                                processTemplate={processTemplate} 
                                curForm={curForm} 
                                updateForm={updateForm}
                                setProcess={setProcessTemplate} 
                                removeField={removeField}
                                moveFieldToForm={moveFieldToForm}
                            /> 

                        }
                    </Paper>
                </Grid2>

                <Grid2 size={2}>
                    <Paper sx={{p: 2, height: "100%"}}>
                        <RemovedElementsView curForm={curForm} curProcess={processTemplate}/>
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
    curProcess: IProcess
    active: DragEndEvent['active']
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
    moveFieldToForm: (newFormId: string, origFormId: string, curField: IFormField) => void
}

async function reactivateField(props: IReactiveField) {
    const {curForm, active, updateForm, curProcess, moveFieldToForm} = props

    const activeData = active.data.current as IFormField

    let curFormCopy: IForm = {...curForm}


    // check if field already exists in current form if so just set active to true
    // if it does not exist in current form, move it from another form to the current form and set active to true
    const inForm = curForm.form_fields?.some(f => f.field_id === activeData.field_id);
    if (inForm) {

        // reactivate field
        curFormCopy.form_fields = curForm.form_fields?.map(f => f.field_id !== activeData.field_id ? f : {...f, active: true})
        curFormCopy.form_fields = sortAndReassignFields(curFormCopy.form_fields || [])
        updateForm({updatedForm: curFormCopy, switchToNewForm: false, removeForm: false})
        return
    } else {
        
        let otherForm = curProcess.forms?.find(form => form.form_fields?.includes(activeData))
        if (otherForm){
            moveFieldToForm(curForm.form_id, otherForm?.form_id, {...activeData, active: true})
        }
        return
    }
}






interface IAddNewField {
    curForm: IForm
    over: DragEndEvent['over']
    active: DragEndEvent['active']
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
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

    curFormCopy.form_fields = sortAndReassignFields(curFormCopy.form_fields || [])
    updateForm({updatedForm: curFormCopy, switchToNewForm: false, removeForm: false});
}






 function sortAndReassignFields(fields: IFormField[]): IFormField[] {
    return fields.sort((a, b) => {
        if (a.field_order === -1 && b.field_order !== -1) return 1;
        if (a.field_order !== -1 && b.field_order === -1) return -1;
        return a.field_order - b.field_order;
    })
    .map((field, index) => ({
        ...field,
        field_order: field.active === false ? -1 : index
    }));

}


function sortAndReassignForms(forms: IForm[]): IForm[] {
    return forms.sort((a, b) => {
        if (a.form_position === -1 && b.form_position !== -1) return 1;
        if (a.form_position !== -1 && b.form_position === -1) return -1;
        return a.form_position - b.form_position;
    }).map((form, index) => ({
        ...form,
        form_position: form.active === false ? -1 : index
    }));
}