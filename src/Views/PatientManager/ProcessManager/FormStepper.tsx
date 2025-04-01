import * as React from 'react';
import Box from '@mui/material/Box';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Form, FormField } from '../../../Redux/Entities/ProcessManagerEntities';
import { FormControl, FormControlLabel, Grid2, InputLabel, MenuItem, Paper, Select, Stack, Switch, TextField } from '@mui/material';
import Grid from '@mui/material/Grid2';
import Checkbox from '@mui/material/Checkbox';
import { useGetProcessByProcessIdQuery, useLazyGetFieldListByProcessIdAndFormIdQuery, usePostProcessFormValuesMutation } from '../../../Redux/PatientManager/PatientManagerApi';
import { useSelector } from 'react-redux';
import { RootState } from '../../../Redux/ReduxStore';
import { useAppDispatch } from '../../../Redux/General/GetSelectors';
import { setCurForm, setCurProcess, setFormField } from '../../../Redux/PatientManager/PatientManagerSlice';

// interface FormCheckboxProps {
//     fieldName: string
//   }

// function FormCheckbox(props: FormCheckboxProps){
//     const {fieldName} = props;

//     const [checked, setChecked] = React.useState(true);

//     const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
//       setChecked(event.target.checked);
//     };
//     return (
//         <FormControlLabel control={<Checkbox checked={checked} onChange={handleChange} />}
//          label={fieldName}
//          >

//         </FormControlLabel>
//       )
// }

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
                            console.log(e.target.value)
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


export default function FormStepper() {

    const curPatient = useSelector((state: RootState) => state.patientManager.curPatient)
    const curProcess = useSelector((state: RootState) => state.patientManager.curProcess)
    const curForm = useSelector((state: RootState) => state.patientManager.curForm)
    const [postFormValues] = usePostProcessFormValuesMutation()
    const [fetchForm, { data: newForm }] = useLazyGetFieldListByProcessIdAndFormIdQuery()
    const [curFormId, setCurFormId] = React.useState("")

    // load form list
    const { data: newProcess } = useGetProcessByProcessIdQuery(curProcess?.process_id ?? "", { skip: !curProcess });
    const dispatch = useAppDispatch()

    // if a new process is loaded  load first form
    React.useEffect(() => {
        if (newProcess != null && newProcess.forms != null && newProcess.forms.length > 0) {
            dispatch(setCurProcess(newProcess))
            setCurFormId(newProcess.forms[0].form_id)
            // const curForm = formList.forms[0]
            // dispatch(setCurForm(curForm))
        }
    }, [newProcess])



    React.useEffect(() => {
        if (curProcess?.process_id) {
            fetchForm({ processId: curProcess?.process_id, formId: curFormId })
            console.log("cur form")
            console.log(curFormId)
        }
    }, [curFormId])

    React.useEffect(() => {
        if (newForm) {
            dispatch(setCurForm(newForm))
            console.log("new form")
            console.log(newForm)
        }
    }, [newForm])



    const steps = curProcess?.forms?.map((form) => form.form_name) || []

    const stepsNumber = steps.length

    // usage of extra useState for FormStepper is easier than
    // using the curForm.position because the stepper has always
    // one more step (the finishing step) than the number of forms in a process
    const [activeStep, setActiveStep] = React.useState(0);
    const [skipped, setSkipped] = React.useState(new Set<number>());

    const isStepOptional = (step: number) => {
        // optional forms can be defined here
        return step in [];
    };

    const isStepSkipped = (step: number) => {
        return skipped.has(step);
    };

    const handleNext = () => {

        // persists the current form
        if (curPatient != null && curProcess != null && curForm != null) {
            postFormValues({
                patientId: curPatient.id,
                processId: curProcess.process_id,
                form: curForm
            })
        }

        let newSkipped = skipped;
        if (isStepSkipped(activeStep)) {
            newSkipped = new Set(newSkipped.values());
            newSkipped.delete(activeStep);
        }
        setSkipped(newSkipped);

        setActiveStep((prevActiveStep) => prevActiveStep + 1);

        if (curProcess && curProcess.forms && curForm) {

            if (curForm.form_position + 1 < curProcess.forms.length) {
                setCurFormId(curProcess.forms[curForm?.form_position + 1].form_id)
            }
        }
        else {
            setCurFormId("null")
        }

    };

    const handleBack = () => {
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
        if (curProcess && curProcess.forms && curForm) {

            if (curForm.form_position !== 0) {
                setCurFormId(curProcess.forms[curForm?.form_position - 1].form_id)
            }
            else {
                setCurFormId(curProcess.forms[curForm?.form_position].form_id)
            }


        };
    }

    const handleSkip = () => {
        if (!isStepOptional(activeStep)) {
            // You probably want to guard against something like this,
            // it should never occur unless someone's actively trying to break something.
            throw new Error("You can't skip a step that isn't optional.");
        }

        setActiveStep((prevActiveStep) => prevActiveStep + 1);
        setSkipped((prevSkipped) => {
            const newSkipped = new Set(prevSkipped.values());
            newSkipped.add(activeStep);
            return newSkipped;
        });
    };

    const handleReset = () => {
        setActiveStep(0);
        if (curProcess && curProcess.forms) {
            setCurFormId(curProcess.forms[0].form_id)
        }

    };


    if (curFormId === null) {
        return <> </>
    }

    return (
        <Box sx={{ width: '70%', border: "5px solid yellow" }}>
            <Stepper activeStep={activeStep}>
                {steps?.map((label, index) => {
                    const stepProps: { completed?: boolean } = {};
                    const labelProps: {
                        optional?: React.ReactNode;
                    } = {};
                    if (isStepOptional(index)) {
                        labelProps.optional = (
                            <Typography variant="caption">Optional</Typography>
                        );
                    }
                    if (isStepSkipped(index)) {
                        stepProps.completed = false;
                    }
                    return (
                        <Step key={label} {...stepProps}>
                            <StepLabel {...labelProps}>{label}</StepLabel>
                        </Step>
                    );
                })}
            </Stepper>

            
            {activeStep === steps?.length ? (
                <React.Fragment>
                    <Typography sx={{ mt: 2, mb: 1 }}>
                        All steps completed - you&apos;re finished
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
                        <Box sx={{ flex: '1 1 auto' }} />
                        <Button onClick={handleReset}>Reset</Button>
                    </Box>
                </React.Fragment>
            ) : (
                <React.Fragment>
                    <Typography sx={{ mt: 2, mb: 1, ml: 2 }}>Step {activeStep + 1}</Typography>
                    <form>
                        <Typography sx={{ mt: 2, mb: 1, ml: 2 }}> Form {curForm?.form_name}</Typography>
                        <Box sx={{ mt: 2, mb: 1, ml: 2 }}>

                            {/* 
                    /////////////
                    Stack Version 
                    */}
                            {/* <Stack spacing={2}>
                        {curForm?.form_fields?.map((curField) => (
                            <FlexibleTypeField field={curField} key={curField.field_id}/>
                        ))}
                    </Stack> */}


                            {/* 
                    /////////////////
                    New Stack Version 
                    */}

                            <Grid2 container spacing={2}>

                                {curForm?.form_fields?.map((curField) => (
                                    <Grid2 size={6} key={curField.field_id}>
                                        <FlexibleTypeField field={curField} />
                                    </Grid2>
                                ))}
                            </Grid2>


                            {/* 
                    ////////////////
                    Original Version
                    */}
                            {/* <Grid container spacing={2}>
                        {curForm?.form_fields?.map((field) =>
                            <div key={field.field_id}>
                            <Grid size={4}>
                                <Paper>{field.field_name}</Paper>
                            </Grid>
                            <Grid size={4}>
                                <FlexibleTypeField field={field}>

                                </FlexibleTypeField>
                            </Grid>
                            <Grid size={4}>
                            </Grid>
                            </div>
                            )
                        }
                    </Grid>      */}
                        </Box>

                    </form>
                    <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
                        <Button
                            color="inherit"
                            disabled={curForm?.form_position === 0}
                            onClick={handleBack}
                            sx={{ mr: 1 }}
                        >
                            Back
                        </Button>
                        <Box sx={{ flex: '1 1 auto' }} />
                        {isStepOptional(activeStep) && (
                            <Button color="inherit" onClick={handleSkip} sx={{ mr: 1 }}>
                                Skip
                            </Button>
                        )}
                        <Button onClick={handleNext}>
                            {curForm?.form_position === (steps?.length ?? 0) - 1 ? 'Finish' : 'Next'}
                        </Button>
                    </Box>
                </React.Fragment>
            )}
        </Box>
    );
}