
/**
 * This component renders a view for a recursive form, allowing users to navigate through nested forms using breadcrumbs and providing options to save, go back, or close the form.
 *
 * @component
 * @param {IRecursionFieldViewProps} props - The properties for the recursive form view.
 * @param {IForm[]} props.recursionFormsList - The list of forms in the recursive form hierarchy.
 * @param {RecursiveFormApi} props.recursiveFormApi - The API for managing the recursive form state.
 * @returns {JSX.Element} The rendered view for the recursive form.
 */

import { Box, Breadcrumbs, Button, ButtonBase, Chip, Grid, IconButton, Stack, StepButton, Typography } from "@mui/material"
import FormComponent from "../../FormComponents/FormComponent"
import { usePostChildFormValuesMutation } from "../../../../../../Redux/Api/PatientManager/PatientManagerApi"
import { useAppSelector } from "../../../../../../Redux/ReduxStore"
import useRecursiveFormApi from "./RecursiveFormApi"
import { CheckCircle, CheckOutlined, ErrorOutlineOutlined, HomeRepairServiceOutlined } from "@mui/icons-material"
import React, { useEffect } from "react"
import { selectIsChildFormPersisted } from "../../../../../../Redux/Api/PatientManager/PatientManagerSlice"

interface IRecursionFieldViewProps {
    childFormValueId: string

}

export function RecursiveFormView({childFormValueId}: IRecursionFieldViewProps) {
    // const {recur, recursiveFormApi} = props
    const [postChildFormValues] = usePostChildFormValuesMutation()
    const curProcess = useAppSelector(state => state.patientManager.curProcess)
    const curPatient = useAppSelector(state => state.patientManager.curPatient)
    const {recursiveFormApi} = useRecursiveFormApi()
    







    const handleSave = async () => {
        // console.log("Saving form data: ", recursiveFormApi.getCurrentForm());
        const currentForm = recursiveFormApi.getFormById(childFormValueId);

        if (!curProcess || !curPatient || !curProcess.process_id || !currentForm) {
            return;
        }

        const postArgs: Parameters<typeof postChildFormValues>[0] = {
            isNew: false,
            processValueId: curProcess.process_value_id ?? null,
            patientId: curPatient.id,
            processId: curProcess.process_id, // jetzt sicher string
            childForm: currentForm,           // jetzt sicher IForm
        };

        try {
            await postChildFormValues(postArgs).unwrap();
        } catch (error) {
            console.error("Save failed:", error);
        }
        
        // if (curProcess && curPatient && recursiveFormApi.getCurrentForm(childFormId)) {
        //     const postArgs = {
        //         isNew: false,
        //         processValueId: curProcess.process_value_id ?? null,
        //         patientId: curPatient.id,
        //         processId: curProcess.process_id ?? null,
        //         childForm: recursiveFormApi.getCurrentForm(childFormId)
        //     }

        //     console.log("Posting Data: ", postArgs);
            


        //     postChildFormValues(postArgs).unwrap()
        //     .then((response: any) => {
        //         console.log("Form data saved successfully: ", response);
        //     })
        
        // }


    }



    // prepare buttons for navigating the recursive form and saving or canceling changes
    return (
        <Box 
            sx={{border: 'red 0.5px dotted', margin: 2}}
        >
            <Stack spacing={2}>
                <Grid
                    container 
                    spacing={2}
                    sx={{justifyContent: 'flex-end'}}
                    aria-label="Recursive Form Actions"
                >
                    <Grid size={'grow'} />
                    <Grid
                        children={
                            <Button
                            children="Save" 
                            onClick={() => { handleSave() }}  
                            />
                        }
                    />
                    <Grid size={'grow'} />
                </Grid>

                <FormComponent
                    curForm={recursiveFormApi.getFormById(childFormValueId)} 
                    updateFieldValue={recursiveFormApi.updateFieldValue}
                    recursiveFormApi={recursiveFormApi}
                />

            </Stack>
        </Box>
    )


}







export function RecursiveFormViewOutletVersion({childFormValueId}: IRecursionFieldViewProps) {
    // const {recur, recursiveFormApi} = props
    const [postChildFormValues] = usePostChildFormValuesMutation()
    const curProcess = useAppSelector(state => state.patientManager.curProcess)
    const curPatient = useAppSelector(state => state.patientManager.curPatient)
    const {recursiveFormApi, recursiveFormIdList} = useRecursiveFormApi()


    const handleSave = async () => {
        const currentForm = recursiveFormApi.getFormById(childFormValueId);

        if (!curProcess || !curPatient || !curProcess.process_id || !currentForm) return

        const postArgs: Parameters<typeof postChildFormValues>[0] = {
            isNew: false,
            processValueId: curProcess.process_value_id ?? null,
            patientId: curPatient.id,
            processId: curProcess.process_id, 
            childForm: currentForm,
        };

        try {
            await postChildFormValues(postArgs).unwrap()
            .then(() => {
                // after saving the current form, set cur child form as persisted in the redux state
                recursiveFormApi.setCurChildFormPersisted(true)
            })

        } catch (error) {
            console.error("Save failed:", error);
        }
        
    }

    // prepare buttons for navigating the recursive form and saving or canceling changes
    return (
        <Stack spacing={2}>

            <Breadcrumbs aria-label="Recursive Form Breadcrumbs">
                {recursiveFormIdList.map((formValueId) => (
                    <Box
                        onClick={() => recursiveFormApi.removeFormsFromIndex(recursiveFormIdList.indexOf(formValueId) + 1)}
                    >
                        <Stack 
                            sx={{alignItems: 'center'}}
                            direction="column"
                            spacing={1}
                        >
                            <RecursiveFormBreadcrumbItem formValueId={formValueId} />
                            <Typography 
                                variant="caption"
                                children={recursiveFormApi.getFormById(formValueId)?.form_label}
                            />
                        </Stack>
                    </Box>

                ))}
            
            </Breadcrumbs>


            <FormComponent
                curForm={recursiveFormApi.getFormById(childFormValueId)} 
                updateFieldValue={recursiveFormApi.updateFieldValue}
                recursiveFormApi={recursiveFormApi}
            />

            <Grid
                container 
                spacing={2}
                sx={{justifyContent: 'flex-end'}}
                aria-label="Recursive Form Actions"
            >
                <Grid 
                    children={
                        <Button
                        children="Go Back" 
                        onClick={recursiveFormApi.removeLastForm}  
                        />
                    }
                />
                <Grid size={'grow'} />
                <Grid
                    children={
                        <Button
                        children="Save" 
                        onClick={() => { handleSave() }}  
                        />
                    }
                />
                <Grid size={'grow'} />
            </Grid>


        </Stack>
    )


}


function RecursiveFormBreadcrumbItem({ formValueId }: { formValueId: string }) {
    const isPersisted = useAppSelector(state =>
        selectIsChildFormPersisted(state, formValueId)
    )

    return isPersisted
        ? <CheckCircle color="success" />
        : <ErrorOutlineOutlined color="primary" />
}