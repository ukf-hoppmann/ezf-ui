import { Chip, Grid2, Stack } from "@mui/material";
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
                    buttonName="Choose Process"
                    />
                }
            />

            {/* <FormSelector processTemplate={processTemplate}/> */}
            <Grid2 
                children={<FormSelector 
                    processTemplate={processTemplate}
                    changeHiddenFormSet={changeHiddenFormSet}
                />}
            />

        </Grid2>
        
    )

}



interface FormSelectorProps{
    processTemplate?: IProcess
    changeHiddenFormSet: (formId: string, selected: boolean) => void
}


function FormSelector({
    processTemplate,
    changeHiddenFormSet
}: FormSelectorProps) {

    return(
        <>
            <Stack direction='row'>
                Select Forms: 
                {processTemplate?.forms.map((form: IForm) => (
                    <FormChip
                        key={form.form_id} 
                        form={form}
                        changeHiddenFormSet={changeHiddenFormSet}
                    /> 
                ))}
            </Stack>

        {/* <FormControl>
            <FormLabel children={'Form selector'} />

            <Stack direction='row'>
                {processTemplate?.forms.map((form: IForm) => (
                    <FormChip 
                        form={form}
                        selectedForms={selectedForms}
                    /> 
                ))}
            </Stack>

        </FormControl> */}
        </>
    )
}


interface FormChipProps{
    form: IForm
    changeHiddenFormSet: (formId: string, selected: boolean) => void
}


function FormChip({
    form,
    changeHiddenFormSet
}: FormChipProps) {

    const [selected, setSelected] = useState<boolean>(true)

    return(
        <Chip
            label={form.form_label}
            variant={selected ? 'filled' : 'outlined'}
            onClick={() => {
                changeHiddenFormSet(form.form_id, !!!selected)
                setSelected(!!!selected)
            }}
        />
    )

}