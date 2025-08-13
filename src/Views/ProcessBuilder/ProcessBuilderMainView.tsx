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
    // setCurForm should not be used in this context. Rather the function updateForm should be applied
    // Just setting the curForm does not update the template. updateForm does update the template
    const [curForm, setCurForm] = useState<IForm>(processTemplate.forms[0]);
    const dispatch = useAppDispatch()


    useEffect(() => {
        if (processTemplate && !!!curForm) {
            setCurForm(processTemplate.forms[0]);
        }
    }, [processTemplate]);



    /// function for moving fields between forms
    const moveFieldToForm = (newFormId: string, curField: IFormField) => {


        console.log("NEEDS UPDATE");
        

        // Updated newForm
        const updatedProcessTemplate = {
            ...processTemplate,
            forms: processTemplate.forms.map(form => {
                
                // // remove from source
                // if (form.form_id === curForm.form_id) {
                //     return {
                //         ...form,
                //         form_fields: (form.form_fields || []).filter(formField => formField.field_id !== curField.field_id)
                //     };
                // }

                // add field to target form
                if (form.form_id === newFormId) {
                    return {
                        ...form,
                        form_fields: [...(form.form_fields || []), {... curField}]
                    }
                }
                return form
            })
        }
        setProcessTemplate(updatedProcessTemplate)
        // const updatedForm = updatedProcessTemplate.forms.find(form => form.form_id === curForm.form_id)
        // if (updatedForm) {
        //     updateForm(updatedForm)
        // }
        // remove field from current form
        const updatedForm = {
            ...curForm,
            form_fields: (curForm.form_fields || []).filter(field => field.field_id !== curField.field_id)
        }
        changeForm(updatedForm)

    }



    // I BREAK:

    //     1. The updateForm should realy update the form and another function should be used for switching between functions
    //     2. the moveFieldToForm does not work correctly. Either duplicates are produced or the field is getting lost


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
        changeForm(curFormCopy)
    }


    const changeForm = (nextForm: IForm) => {
        let processTemplateCopy = structuredClone(processTemplate)
        processTemplateCopy.forms = processTemplate.forms?.map(f => f.form_id === nextForm.form_id ? nextForm : f) || [nextForm];
        setProcessTemplate(processTemplateCopy)
        setCurForm(nextForm)
    }



    // // Change the current form and update the process template prior to setting it
    // const updateForm = (newForm: IForm) => {
    //     let curProcessCopy = { ...processTemplate };
    //     curProcessCopy.forms = curProcessCopy.forms?.map(f => f.form_id === newForm.form_id ? newForm : f) || [newForm];
    //     setProcessTemplate(curProcessCopy);
    //     setCurForm(newForm);
    // }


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
                changeForm,
                dispatch
            })
        } else if (active.id.toString().startsWith("RemovedField_")) {
            await reactivateField({
                active,
                changeForm,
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
                        updateForm={changeForm}
                        setProcess={setProcessTemplate} 
                        removeField={removeField}
                        moveFieldToForm={moveFieldToForm}
                    />
                </Grid2>

                <Grid2 size={2}>
                    <RemovedElementsView curForm={curForm} />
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
    changeForm: (form: IForm) => void
}

async function reactivateField(props:IReactiveField) {
    const {curForm, active, changeForm} = props

    const activeData = active.data.current as IFormField

    let curFormCopy: IForm = {...curForm}
    curFormCopy.form_fields = curForm.form_fields?.map(f => f.field_id !== activeData.field_id ? f : {...f, active: true})

    changeForm(curFormCopy)
}




interface IAddNewField {
    curForm: IForm
    over: DragEndEvent['over']
    active: DragEndEvent['active']
    changeForm: (form: IForm) => void
    dispatch: AppDispatch
}

async function addNewField(props: IAddNewField) {

    const {curForm, active, changeForm, dispatch} = props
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