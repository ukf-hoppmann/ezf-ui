import * as React from 'react';
import Box from '@mui/material/Box';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { FormField, Process } from '../../../Redux/Entities/ProcessManagerEntities';
import {FormControlLabel, Paper, Select, TextField } from '@mui/material';
import Grid from '@mui/material/Grid2';
import Checkbox from '@mui/material/Checkbox';
import { useGetFieldListByProcessIdAndFormIdQuery, useGetFormListByProcessIdQuery } from '../../../Redux/PatientManager/PatientManagerApi';
import { useSelector } from 'react-redux';
import { RootState } from '../../../Redux/ReduxStore';
import { useAppDispatch } from '../../../Redux/General/GetSelectors';
import { setCurForm } from '../../../Redux/PatientManager/PatientManagerSlice';

interface FormCheckboxProps {
    fieldName: string
  }

function FormCheckbox(props: FormCheckboxProps){
    const {fieldName} = props;

    const [checked, setChecked] = React.useState(true);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setChecked(event.target.checked);
    };
    return (
        <FormControlLabel control={<Checkbox checked={checked} onChange={handleChange} defaultChecked />}
         label={fieldName}
         >
            
        </FormControlLabel>
      )
}

interface FlexibleTypeFieldProps {
    field: FormField
  }

function FlexibleTypeField(props: FlexibleTypeFieldProps){

    const {field} = props

    switch(field.field_type){
        case "Date": {
        return(
            <TextField type="date" label={field.field_name}
            slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}>

            </TextField>
            )
        }
        case "Bool":{
            return(
                <FormCheckbox fieldName={field.field_name}>

                </FormCheckbox>
            )

        }
        case "number":{
            return(
                <TextField type="number">

                </TextField>
            )
        }
        case "enum":{
            return(
                <Select>

                </Select>
            )
        }
        default:
            return(
                <TextField>

                </TextField>
            )
    }




}


interface FormStepperProps{
    process: Process | undefined,
    // forms: Form[] | undefined ,
}


export default function FormStepper(props: FormStepperProps) {
    
    

    const {process} = props

    const curProcess = useSelector((state: RootState) => state.patientManager.curProcess)
    const curForm =useSelector((state: RootState) => state.patientManager.curForm)
    
    // load form list
    const {data: formList} = useGetFormListByProcessIdQuery(curProcess?.process_id ?? "", {skip: curProcess === null });
    const dispatch = useAppDispatch()


    React.useEffect(() => {
        if (curProcess == null) {
            return;
        }
    }, [curProcess])


    
    React.useEffect(() => {
        if (formList != null && formList.forms != null && formList.forms.length > 0) {
            const curForm = formList.forms[0]
            dispatch(setCurForm(curForm))
        }
    }, [formList])


    
    React.useEffect(() => {
        console.log(curForm)
    }, [curForm])


    
    if (process === undefined){
        return <>
        </>
    }


    return <h1>HI</h1>
    const steps = process?.forms?.map((form) => form.form_name)

        
    const formData = useGetFieldListByProcessIdAndFormIdQuery({processId: "1", formId: "1"}, {skip: process === undefined})

    const formId = formData.data?.form_id
    const formName = formData.data?.form_name
    const formFields = formData.data?.form_fields
    

    const [activeStep, setActiveStep] = React.useState(0);
    const [skipped, setSkipped] = React.useState(new Set<number>());

    const isStepOptional = (step: number) => {
        return step === 1;
    };

    const isStepSkipped = (step: number) => {
        return skipped.has(step);
    };

    const handleNext = () => {
        let newSkipped = skipped;
        if (isStepSkipped(activeStep)) {
        newSkipped = new Set(newSkipped.values());
        newSkipped.delete(activeStep);
        }

        setActiveStep((prevActiveStep) => prevActiveStep + 1);
        setSkipped(newSkipped);
    };

    const handleBack = () => {
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
    };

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
    };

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
                <Typography sx={{ mt: 2, mb: 1, ml: 2}}> Form {formName}</Typography>
                <Box sx={{ mt: 2, mb: 1, ml: 2}}>
                    <Grid container spacing={2}>
                        {formFields?.map((field) =>
                            <>
                            <Grid size={4}>
                                <Paper>{field.field_name}</Paper>
                            </Grid>
                            <Grid size={4}>
                                <FlexibleTypeField field={field}>

                                </FlexibleTypeField>
                            </Grid>
                            <Grid size={4}>
                            </Grid>
                            </>
                            )
                        }
                    </Grid>     
                </Box>
                
            </form>
            <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
                <Button
                color="inherit"
                disabled={activeStep === 0}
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
                {activeStep === (steps?.length ?? 0) - 1 ? 'Finish' : 'Next'}
                </Button>
            </Box>
            </React.Fragment>
        )}
        </Box>
    );
}