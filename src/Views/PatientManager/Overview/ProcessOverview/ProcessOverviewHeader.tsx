import { Box, Chip, FormControlLabel, FormLabel, Grid2, Stack, Switch } from "@mui/material";
import { useState } from "react";
import { IForm, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import ProcessTemplateLoader from "../../../Basics/FunctionalElements/TemplateLoader";



interface ProcessOverviewHeaderProps{
    setTemplate: (template: IProcess) => void
    processTemplate?: IProcess
    changeHiddenFormSet: (formId: string, selected: boolean) => void
    // formsToHide: Set<string>
    // setFormsToHide: (formsToHide: Set<string>) => void
}


export default function({
    setTemplate,
    processTemplate,
    changeHiddenFormSet,
}: ProcessOverviewHeaderProps) {


    return (
        <Grid2 container spacing={1} sx={{m: 1}}>

            <Grid2 
                children={
                    <ProcessTemplateLoader 
                    setProcessTemplate={setTemplate}
                    fullTemplate={true}
                    buttonName={processTemplate?.process_name ?? "Choose Process"}
                    />
                }
            />

            {/* <FormSelector processTemplate={processTemplate}/> */}
            <Grid2 
                children={<FormSelectorList 
                    processTemplate={processTemplate}
                    changeHiddenFormSet={changeHiddenFormSet}
                />}
            />

        </Grid2>
        
    )

}



interface FormSelectorListProps{
    processTemplate?: IProcess
    changeHiddenFormSet: (formId: string, selected: boolean) => void
}


function FormSelectorList({
    processTemplate,
    changeHiddenFormSet
}: FormSelectorListProps) {

    return(
        <Box
            alignContent='center'
            alignItems='center'
        >
            {/* {processTemplate?.process_name + ": "}  */}
            <Stack direction='row'>
                {processTemplate?.forms.map((form: IForm) => (
                    <FormSelector
                        key={form.form_id} 
                        form={form}
                        changeHiddenFormSet={changeHiddenFormSet}
                    /> 
                ))}
            </Stack>
        </Box>
    )
}




interface FormSelectorProps{
    form: IForm
    changeHiddenFormSet: (formId: string, selected: boolean) => void
}


function FormSelector({
    form,
    changeHiddenFormSet
}: FormSelectorProps) {

    const [selected, setSelected] = useState<boolean>(true)

    return(
        <>
            {/* <Chip
                label={form.form_label}
                variant={selected ? 'filled' : 'outlined'}
                onClick={() => {
                    changeHiddenFormSet(form.form_id, !!!selected)
                    setSelected(!!!selected)
                }}
            /> */}

            <FormControlLabel
                label={form.form_label}
                labelPlacement="top"
                control={
                    <Switch 
                        value={selected}
                        onChange={() => {
                            changeHiddenFormSet(form.form_id, !!!selected)
                            setSelected(!!!selected)
                        }}
                    />
                }
            />

        </>
    )

}