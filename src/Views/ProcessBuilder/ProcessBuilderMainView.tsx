import { DndContext, DragEndEvent } from "@dnd-kit/core"; // Assuming you are using DnD Kit for drag-and-drop functionality
import { Grid2 } from "@mui/material";
import { JSX, useEffect, useState } from "react";
import { v4 as uuidv4 } from 'uuid';
import { IConfirmationModalInfo } from "../../Redux/Entities/ModalEntities";
import { createNewForm, createNewProcess, IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { confirmationModalThunkWithBody } from "../../Redux/LoggingAndUserinteractions/ModalThunk";
import { AppDispatch, useAppDispatch } from "../../Redux/ReduxStore";
import ElementChooser from "./ElementChooser/ElementChooser";
import ProcessPreview from "./ProcessPreview/ProcessPreview";
import RemovedElementsView from "./RemovedElements/RemovedElementsMainView";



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
    const [removedFieldList, setRemovedFieldList] = useState<IFormField>(
        curForm.form_fields?.filter(f => f.active == false) || [] as IFormField[]
    )
    const dispatch = useAppDispatch()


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
                    setRemovedFieldList(prev => (prev ? [...prev, field] : [field]));
                }
            })
        }
    }


    useEffect(() => {
        if (processTemplate && !!!curForm) {
            setCurForm(processTemplate.forms[0]);
        }
    }, [processTemplate]);

    // Change the current form and update the process template prior to setting it
    const updateForm = (newForm: IForm) => {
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
                dispatch,
                over,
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
                

                <Grid2 size={2} border={'1px red solid'}>
                    <ElementChooser setProcessTemplate={setProcessTemplate} curProcess={processTemplate} curForm={curForm} setCurForm={setCurForm} />
                </Grid2>
                <Grid2 size={8} border={'1px blue solid'}>
                    <ProcessPreview 
                        processTemplate={processTemplate} 
                        curForm={curForm} 
                        updateForm={updateForm}
                        setProcess={setProcessTemplate} 
                        removeField={removeField}
                    />
                </Grid2>

                <Grid2 size={2}>
                    <RemovedElementsView removedFieldList={removedFieldList}/>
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
    over: DragEndEvent['over']
    active: DragEndEvent['active']
    updateForm: (form: IForm) => void
    dispatch: AppDispatch
}

async function reactivateField(props:IReactiveField) {
    const {curForm, over, active, updateForm, dispatch} = props

    const activeData = active.data.current as IFormField

    let curFormCopy: IForm = {...curForm}
    curFormCopy.form_fields = curForm.form_fields?.map(f => f.field_id !== activeData.field_id ? f : {...f, active: true})

    console.log(curFormCopy);
    

}




interface IAddNewField {
    curForm: IForm
    over: DragEndEvent['over']
    active: DragEndEvent['active']
    updateForm: (form: IForm) => void
    dispatch: AppDispatch
}

async function addNewField(props: IAddNewField) {

    const {curForm, over, active, updateForm, dispatch} = props

    I BREAK:
        Needs to be continued
        For testing needs an deactivated field

    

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

    updateForm(curFormCopy);
}