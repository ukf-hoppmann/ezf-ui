import * as React from 'react';
import Box from '@mui/material/Box';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import Button from '@mui/material/Button';
import { Form, FormField, Process } from '../../../Redux/Entities/ProcessManagerEntities';
import { FormControl, FormControlLabel, Grid2, InputLabel, MenuItem, Select, StepButton, Switch, TextField, useTheme } from '@mui/material';
import { useGetTemplateProcessQuery, useLazyGetTemplateFormQuery, usePostProcessFormValuesMutation } from '../../../Redux/PatientManager/PatientManagerApi';
import { useSelector } from 'react-redux';
import { RootState } from '../../../Redux/ReduxStore';
import { useAppDispatch } from '../../../Redux/General/GetSelectors';
import { setCurForm, setCurProcess, setFormField } from '../../../Redux/PatientManager/PatientManagerSlice';
import { PatientCore } from '../../../Redux/Entities/CorePatientEntities';


interface FormStepperProps{
    isNewProcess: boolean
}


export default function FormStepper(props: FormStepperProps) {

    const theme = useTheme()

    const curPatient = useSelector((state: RootState) => state.patientManager.curPatient)
    const curProcess = useSelector((state: RootState) => state.patientManager.curProcess)
    const curForm = useSelector((state: RootState) => state.patientManager.curForm)
    const [fetchForm, { data: newForm }] = useLazyGetTemplateFormQuery()
    const [curFormId, setCurFormId] = React.useState("")

    // load form list
    const { data: newProcess } = useGetTemplateProcessQuery(curProcess?.process_id ?? "", { skip: !curProcess });
    const dispatch = useAppDispatch()

    // if a new process is loaded  load first form
    React.useEffect(() => {
        if (newProcess != null && newProcess.forms != null && newProcess.forms.length > 0) {
            dispatch(setCurProcess(newProcess))
            setCurFormId(newProcess.forms[0].form_id)
        }
    }, [newProcess])



    React.useEffect(() => {
        if (curProcess?.process_id && curFormId) {
            if (props.isNewProcess) 
                fetchForm({ processId: curProcess?.process_id, formId: curFormId })
            else    
                fetchForm({ processId: curProcess?.process_id, formId: curFormId })
        }
    }, [curFormId])

    React.useEffect(() => {
        if (newForm) {
            dispatch(setCurForm(newForm))
        }
    }, [newForm])

    return (
        <Box sx={{ border: "5px solid" }}>

            {(!curProcess || !curForm) ? <> Choose a process!</> :
                <>
                    <StepperComponent 
                    curForm={curForm}
                    curProcess={curProcess}
                    setCurFormId={setCurFormId}
                    />
                    
                    <FormFields curForm={curForm}/>
                    
                    <StepperButtons
                    setCurFormId={setCurFormId}
                    curPatient={curPatient}
                    curProcess={curProcess}
                    curForm={curForm}
                    />
                
                </>
                
            }
        </Box>
    );
}


interface StepperElementProps{
    curProcess: Process | null
    curForm: Form | null
    setCurFormId: (formId: string) => void
}
function StepperComponent(props: StepperElementProps) {

    const handelStepSelect = (step: Form) => {
            props.setCurFormId(step.form_id)
    }


    return (
        <Box>
            <Stepper nonLinear activeStep={props.curForm?.form_position}>
                {props.curProcess?.forms?.map((element) => {
                    return(
                        <Step key={element.form_id}>
                            <StepButton 
                                onClick={() => handelStepSelect(element)}
                                disableRipple
                                sx={{":focus": {outline: 0}}}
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
    setCurFormId: (formId: string) => void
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
            postFormValues({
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
                    props.setCurFormId(nextForm.form_id)
                }
            }
        }
    };



    const handleBack = () => {
        if (curProcess && curProcess.forms && curForm) {
            if (curForm.form_position !== 0) {
                let lastForm = curProcess.forms.find((element) => element.form_position === curForm.form_position - 1)
                if (lastForm != null) {
                    props.setCurFormId(lastForm.form_id)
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
                <Grid2 size={6} key={curField.field_id}>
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
    const width = "100%"
    const dispatch = useAppDispatch()
    const handleChange = (field: FormField, newValue: string | boolean | number) => {
        const newField = { ...field }
        newField.field_value = newValue
        dispatch(setFormField(newField))
    }


    switch (field.field_type) {
        case "datetime":
        case "date": {
            return (
                <TextField
                    type="date"
                    // label={field.field_name}
                    label={field.field_type}
                    sx={{ width: width }}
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
                <Box>
                    <FormControlLabel
                        control={<Switch
                            checked={field.field_value === true}
                            onChange={(event) => {
                                handleChange(field, event.target.checked)
                            }}
                        />}
                        label={field.field_type}
                    />
                </Box>
            )

        }
        case "integer":
        case "float": {
            return (
                <TextField
                    type="number"
                    // label={field.field_name}
                    label={field.field_type}
                    sx={{ width: width }}
                    onChange={(e) => {
                        handleChange(field, Number(e.target.value))
                    }}
                />
            )
        }
        case "enum": {
            const [value, setValue] = React.useState<string>("")
            return (
                <FormControl sx={{ width: '100%' }}>
                    <InputLabel >{field.field_type}</InputLabel>
                    <Select
                        // label={field.field_name}
                        label={field.field_type}
                        sx={{ width: width }}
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
        // case: ""
        default:
            return (
                <TextField
                    // label={field.field_name}
                    label={field.field_type}
                    sx={{ width: width }}
                    onChange={(e) => handleChange(field, e.target.value)}
                >

                </TextField>
            )
    }
}
