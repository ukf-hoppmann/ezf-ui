
/**
 * This component renders a view for a recursive form, allowing users to navigate through nested forms using breadcrumbs and providing options to save, go back, or close the form.
 *
 * @component
 * @param {IRecursionFieldViewProps} props - The properties for the recursive form view.
 * @param {IForm[]} props.recursionFormsList - The list of forms in the recursive form hierarchy.
 * @param {RecursiveFormApi} props.recursiveFormApi - The API for managing the recursive form state.
 * @returns {JSX.Element} The rendered view for the recursive form.
 */

import { Box, Breadcrumbs, Button, Chip, Grid, Stack } from "@mui/material"
import FormComponent from "../../FormComponents/FormComponent"
import { usePostChildFormValuesMutation } from "../../../../../../Redux/Api/PatientManager/PatientManagerApi"
import { useAppSelector } from "../../../../../../Redux/ReduxStore"
import useRecursiveFormApi from "./RecursiveFormApi"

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
        
    }



    // prepare buttons for navigating the recursive form and saving or canceling changes
    return (
        <Box 
            sx={{border: 'red 0.5px dotted', margin: 2}}
        >
            <Stack spacing={2}>


                <Breadcrumbs aria-label="Recursive Form Breadcrumbs">
                    {recursiveFormIdList.map((formValueId, index) => (
                        <Chip 
                            key={formValueId}
                            label={recursiveFormApi.getFormById(formValueId)?.form_label || `Form ${index + 1}`}
                            onClick={() => {
                                // remove all forms after the clicked breadcrumb
                                recursiveFormApi.removeFormsFromIndex(index + 1)
                            }}
                        />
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
        </Box>
    )


}