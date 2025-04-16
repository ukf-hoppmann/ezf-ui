/**
 * FormStepper Component
 * 
 * This component renders a stepper-based form navigation system for managing processes and forms.
 * It supports both new processes and existing processes for a patient. The component fetches and 
 * displays forms dynamically based on the current process and patient data.
 * 
 * @param props - The properties for the FormStepper component.
 * @param props.isNewProcess - A boolean indicating whether the process is new or existing.
 * 
 * @returns A React component that renders the form stepper, form fields, and navigation buttons.
 */

/**
 * StepperComponent
 * 
 * This sub-component renders the stepper navigation for the forms in the current process.
 * 
 * @param props - The properties for the StepperComponent.
 * @param props.curProcess - The current process object containing form details.
 * @param props.curForm - The current form object being displayed.
 * @param props.setCurFormId - A function to update the current form ID.
 * 
 * @returns A React component that renders the stepper navigation.
 */

/**
 * StepperButtons
 * 
 * This sub-component renders the navigation buttons (Back, Save, Next) for the form stepper.
 * 
 * @param props - The properties for the StepperButtons component.
 * @param props.setCurFormId - A function to update the current form ID.
 * @param props.curPatient - The current patient object.
 * @param props.curProcess - The current process object.
 * @param props.curForm - The current form object being displayed.
 * 
 * @returns A React component that renders the navigation buttons for the stepper.
 */

/**
 * FormFields
 * 
 * This sub-component renders the fields of the current form dynamically based on the form's structure.
 * 
 * @param props - The properties for the FormFields component.
 * @param props.curForm - The current form object containing the fields to be displayed.
 * 
 * @returns A React component that renders the form fields.
 */

/**
 * FlexibleTypeField
 * 
 * This sub-component dynamically renders a form field based on its type (e.g., date, boolean, integer, etc.).
 * 
 * @param props - The properties for the FlexibleTypeField component.
 * @param props.field - The form field object containing metadata about the field (type, value, etc.).
 * 
 * @returns A React component that renders the appropriate input field for the given form field type.
 */
import { Divider, FormControl, FormControlLabel, Grid2, InputLabel, MenuItem, Paper, Select, StepButton, Switch, TextField } from '@mui/material';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Step from '@mui/material/Step';
import Stepper from '@mui/material/Stepper';
import * as React from 'react';
import { useSelector } from 'react-redux';
import { PatientCore } from '../../../Redux/Entities/CorePatientEntities';
import { Form, FormField, Process } from '../../../Redux/Entities/ProcessManagerEntities';
import { useAppDispatch } from '../../../Redux/General/GetSelectors';
import { useLazyGetFormByPatientidQuery, useLazyGetTemplateFormQuery, usePostProcessFormValuesMutation } from '../../../Redux/PatientManager/PatientManagerApi';
import { setCurForm, setFormField } from '../../../Redux/PatientManager/PatientManagerSlice';
import { RootState } from '../../../Redux/ReduxStore';
import { builderChoices, slotPropsBuilder, sxBuilder } from '../../../Redux/Styling/SlotProps';


export default function FormStepper() {
    const dispatch = useAppDispatch()

    const curPatient = useSelector((state: RootState) => state.patientManager.curPatient)
    const curProcess = useSelector((state: RootState) => state.patientManager.curProcess)
    const curForm = useSelector((state: RootState) => state.patientManager.curForm)
    const [fetchTemplateForm, { data: newTemplateForm }] = useLazyGetTemplateFormQuery()
    const [fetchPatientForm, {data: newPatientForm}] = useLazyGetFormByPatientidQuery()
    // const [curFormId, setCurFormId] = React.useState("")



    // if the process changes, set first formId
    React.useEffect(() => {
        if (curProcess && curProcess.forms && curProcess.forms.length > 0) {
            handleFormChange(curProcess.forms[0].form_id)
        }
    }, [curProcess])


    const handleFormChange = (newFormId: string) => {
        console.log("Changing form")
        console.log(newFormId);
        
        if (curProcess?.process_value_id) {
            fetchPatientForm({processValueId: curProcess.process_value_id, formId: newFormId})
        } else if (curProcess) {
            fetchTemplateForm({processId: curProcess?.process_id, formId: newFormId})
        }
    }

    // if formId changes load corresponding form
    // React.useEffect(() => {
    //     console.log(curFormId)
    //     if (curFormId) {
    //         if (curProcess?.process_value_id) {
    //             fetchPatientForm({processValueId: curProcess.process_value_id, formId: curFormId})
    //         } else if (curProcess) {
    //             fetchTemplateForm({processId: curProcess?.process_id, formId: curFormId})
    //         }
    //     }
    // }, [curFormId])

    // If a new form is loaded store in curForm
    React.useEffect(() => {
        if (newTemplateForm)
            dispatch(setCurForm(newTemplateForm))
    }, [newTemplateForm])

    React.useEffect(() => {
        if (newPatientForm)
            dispatch(setCurForm(newPatientForm))
    }, [newPatientForm])




    return (
        (!curProcess || !curForm) ? <></> :

            <Paper sx={{ padding: 1, height: "100%", width: "100%" }}>
                <StepperComponent 
                    curForm={curForm}
                    curProcess={curProcess}
                    // setCurFormId={setCurFormId}
                />
                <Divider sx={{my: 3, width: "100%"}}/>
                
                <FormFields curForm={curForm}/>
                
                <StepperButtons
                    // setCurFormId={setCurFormId}
                    curPatient={curPatient}
                    curProcess={curProcess}
                    curForm={curForm}
                />
            
            </Paper>
    );
}


interface StepperElementProps{
    curProcess: Process | null
    curForm: Form | null
    // setCurFormId: (formId: string) => void
}
function StepperComponent(props: StepperElementProps) {

    const handelStepSelect = (step: Form) => {
            // props.setCurFormId(step.form_id)
    }


    return (
        <Box>
            <Stepper 
                nonLinear 
                activeStep={props.curForm?.form_position}
                alternativeLabel    
            >
                {props.curProcess?.forms?.map((element) => {
                    return(
                        <Step key={element.form_id}>
                            <StepButton 
                                onClick={() => handelStepSelect(element)}
                                sx={sxBuilder([builderChoices.disableOutline])}
                            >
                                {element.form_name}
                            </StepButton>
                        </Step>
                    )
                })}
            </Stepper>
        </Box>
    )


}








interface StepperButtonsProps{
    // setCurFormId: (formId: string) => void
    curPatient: PatientCore | null
    curProcess: Process | null
    curForm: Form | null
}

function StepperButtons(props: StepperButtonsProps) {
    const {curPatient, curProcess, curForm} = props
    const [postFormValues] = usePostProcessFormValuesMutation()


    const handleSave = () => {
        // persists the current form
        if (curPatient != null && curProcess != null && curForm != null) {
            console.log(curProcess)
            console.log("Posting form values is commented out.")
            postFormValues({
                processValueId: curProcess.process_value_id ?? null,
                patientId: curPatient.id,
                processId: curProcess.process_id,
                form: curForm
            })
        }
    }

    const handleNext = () => {

        // load next form field
        if (curProcess && curProcess.forms && curForm) {
            if (curForm.form_position + 1 < curProcess.forms.length) {
                let nextForm = curProcess.forms.find((element) => element.form_position == curForm.form_position + 1)
                if (nextForm != null) {
                    // props.setCurFormId(nextForm.form_id)
                }
            }
        }
    };



    const handleBack = () => {
        if (curProcess && curProcess.forms && curForm) {
            if (curForm.form_position !== 0) {
                let lastForm = curProcess.forms.find((element) => element.form_position === curForm.form_position - 1)
                if (lastForm != null) {
                    // props.setCurFormId(lastForm.form_id)
                } 
            }
        }
    }


    return (
        <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
            <Button
                // color="inherit"
                disabled={props.curForm?.form_position === 0}
                onClick={handleBack}
                sx={{ mr: 1 }}
            >
                Back
            </Button>

            <Box sx={{ flex: '1 1 auto' }} />

            <Button
                // color="inherit"
                onClick={handleSave}
            >
                Save
            </Button>

            <Box sx={{ flex: '1 1 auto' }} />

            <Button 
                onClick={handleNext}
                disabled={props.curForm?.form_position === (curProcess?.forms?.length ?? 0) - 1}
            >
                {props.curForm?.form_position === (props.curProcess?.forms?.length ?? 0) - 1 ? 'Finished' : 'Next'}
            </Button>
        </Box>
    )
}



interface FormFieldsProps {
    curForm: Form | null
}


function FormFields(props: FormFieldsProps) {
    return (
        <Grid2 container spacing={2}>
            {props.curForm?.form_fields?.map((curField) => (
                <Grid2 size={12} key={curField.field_id}>
                    <FlexibleTypeField field={curField} />
                </Grid2>
            ))}
        </Grid2>
    )
}


interface FlexibleTypeFieldProps {
    field: FormField
}

function FlexibleTypeField(props: FlexibleTypeFieldProps) {

    const { field } = props
    const presetSx = {
        width: "100%",
    }
    const dispatch = useAppDispatch()
    const handleChange = (field: FormField, newValue: string | boolean | number) => {
        const newField = { ...field }
        newField.field_value = newValue
        dispatch(setFormField(newField))
    }


    switch (field.field_type) {
        case "datetime": {
            return (
                <TextField
                    type="datetime-local"
                    // label={field.field_name}
                    label={field.field_type}
                    sx={presetSx}
                    value={field.field_value ?? ""}
                    onChange={(e) => {
                        handleChange(field, e.target.value)
                    }}
                    slotProps={slotPropsBuilder([builderChoices.shrinkLable])} 
                    />
            )
        }
        case "date": {
            return (
                    <TextField
                        type="date"
                        // label={field.field_name}
                        label={field.field_type}
                        sx={presetSx}
                        value={field.field_value ?? ""}
                        onChange={(e) => {
                            handleChange(field, e.target.value)
                        }}
                        slotProps={{
                            inputLabel: {
                                shrink: true,
                            },
                        }}>

                    </TextField>
            )
        }
        case "bool": {
            return (
                    <FormControlLabel
                        control={<Switch
                            checked={field.field_value === true}
                            sx={presetSx}
                            onChange={(event) => {
                                handleChange(field, event.target.checked)
                            }}
                        />}
                        label={field.field_type}
                    />
            )

        }
        case "integer": {
            return (
                    <TextField
                        type="number"
                        // label={field.field_name}
                        label={field.field_type}
                        value={field.field_value ?? ""}
                        sx={presetSx}
                        onChange={(e) => {
                            let parsVal = parseInt(e.target.value)
                            if (!isNaN(parsVal)) {
                                handleChange(field, parsVal)
                            }
                        }}
                    />
            )
        }
        case "float": {
            return (
                    <TextField
                        type="number"
                        // label={field.field_name}
                        label={field.field_type}
                        value={field.field_value ?? ""}
                        sx={presetSx}
                        onChange={(e) => {
                            let parsVal = parseFloat(e.target.value)
                            if (!isNaN(parsVal)) {
                                handleChange(field, parsVal)
                            }
                        }}
                    />
            )
        }
        case "enum": {
            const [value, setValue] = React.useState<string>(String(field.field_value ?? ""))
            return (
                    <FormControl sx={presetSx}>
                        <InputLabel >{field.field_type}</InputLabel>
                        <Select
                            // label={field.field_name}
                            label={field.field_type}
                            value={value ?? ""}
                            onChange={(e) => {
                                setValue(e.target.value as string)
                                handleChange(field, e.target.value)
                            }}
                        >
                            {field.enum_values?.map((element) => (
                                <MenuItem key={element} value={element}>{element}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
            )
        }
        case "str":
            return(
                <TextField
                    // label={field.field_name}
                    label={field.field_type}
                    sx={presetSx}
                    value={field.field_value ?? ""}
                    onChange={(e) => handleChange(field, e.target.value)}
                >

                </TextField>
            )
        default:
            return (
                <h3>The field {field.field_type} could not be mapped.</h3>
            )
    }
}
