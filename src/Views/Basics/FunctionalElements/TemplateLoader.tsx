import { Button, Popover, Stack } from "@mui/material";
import React, { useEffect, useState } from "react";
import { IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { patientManagerApi, useGetProcessListByIdQuery } from "../../../Redux/Api/PatientManager/PatientManagerApi";
import { AppDispatch, useAppDispatch } from "../../../Redux/ReduxStore";




/**
 * The FetchProcessBuilder is a utility functtion to support an easier fetching of the process.
 * As parameters it takes an object with the following properties:
 * - template: boolean - whether to fetch a template process or a patient process
 * - pid: string - the id of the process to fetch
 * - includeInactives: boolean - whether to include inactive forms in the fetched process
 * 
 * The function builds the url parameters for fetching the process based on the given parameters.
 * On success it returns the fetched process, on failure it returns undefined.
 */

export interface IFetchProcessBuilder{
    template: boolean
    pid: string
    includeInactives: boolean
}
export async function fetchProcessBuilder(
        props: IFetchProcessBuilder,
        dispatch: AppDispatch
    ) : Promise<IProcess | undefined> {

    // add chosen options
    let fetchParam = []
    props.template ? fetchParam.push("template=true") : fetchParam.push("template=false")
    if (props.pid) {fetchParam.push("pid=" + props.pid)}
    if (props.includeInactives) {fetchParam.push("includeInactives=true")}

    // fetch the process with the built url parameters. If successful return the process data, else return undefined
    try {
        const response = await dispatch(patientManagerApi.endpoints.getProcessById.initiate(fetchParam.join("&"))).unwrap()
        return response
    } catch {
        return undefined
    }
}




/**
 * The FetchFormBuilder is a utility function to support an easier fetching of the form.
 * As parameters it takes an object with the following properties:
 * - template: boolean - whether to fetch a template form or a patient form
 * - pid: string - the id of the process the form belongs to
 * - fid: string - the id of the form to fetch
 * - includeInactives: boolean - whether to include inactive fields in the fetched form
 * 
 * The function builds the url parameters for fetching the form based on the given parameters.
 * On success it returns the fetched form, on failure it returns undefined.
 */

export interface IFetchChildFormBuilder {
    template: boolean
    pid: string
    fid: string
    pfvid: string
    cfvid: string
    includeInactives: boolean
}

export async function fetchChildFormBuilder(
    props: IFetchChildFormBuilder,
    dispatch: AppDispatch
) : Promise<IForm | undefined> {
    console.log("HIAOHNKLNSDFÖKLDSFKJSDÖJKGFJÖKLSDFJKJKL");
    
    let fetchParams = []
    props.template ? fetchParams.push("template=true") : fetchParams.push("template=false")
    props.includeInactives ? fetchParams.push("includeInactives=true") : fetchParams.push("includeInactives=false")

    // pid: processId or processValueId, depending on whether a template or patient form should be fetched
    if (props.pid) {fetchParams.push("pid=" + props.pid)}

    // fid: formId of the form to fetch
    if (props.fid) {fetchParams.push("fid=" + props.fid)}
    
    // pfvid: parentFormValueId, needed to fetch the correct child form value based on the parent form value
    if (props.pfvid) {fetchParams.push("pfvid=" + props.pfvid)}

    // cfvid: childFormValueId, needed to fetch the correct child form value based on the parent form value
    if (props.cfvid) {fetchParams.push("cfvid=" + props.cfvid)}


    try {
        const response = await dispatch(patientManagerApi.endpoints.getChildFormById.initiate(fetchParams.join("&"))).unwrap()
        return response
    } catch {
        console.log("HI THERE");
        
        return undefined
    }
}



/**
 * The FetchFormBuilder is a utility function to support an easier fetching of the form.
 * As parameters it takes an object with the following properties:
 * - template: boolean - whether to fetch a template form or a patient form
 * - pid: string - the id of the process the form belongs to
 * - fid: string - the id of the form to fetch
 * - includeInactives: boolean - whether to include inactive fields in the fetched form
 * 
 * The function builds the url parameters for fetching the form based on the given parameters.
 * On success it returns the fetched form, on failure it returns undefined.
 */
export interface IFetchFormBuilder{
    template: boolean
    pid: string
    fid: string
    includeInactives: boolean
}

export async function fetchFormBuilder(
    props: IFetchFormBuilder,
    dispatch: AppDispatch,
) : Promise<IForm | undefined> {

    let fetchParams = []
    props.template ? fetchParams.push("template=true") : fetchParams.push("template=false")
    props.includeInactives ? fetchParams.push("includeInactives=true") : fetchParams.push("includeInactives=false")
    if (props.pid) {fetchParams.push("pid=" + props.pid)}
    if (props.fid) {fetchParams.push("fid=" + props.fid)}

    try {
        const response = await dispatch(patientManagerApi.endpoints.getFormById.initiate(fetchParams.join("&"))).unwrap()
        return response
    } catch {
        return undefined
    }
    
}





/**
 * The ProcessTemplateLoader component is a reusable component that renders a button which opens a popover to choose a process template.
 * On choosing a template, a list of templates is fetched and the chosen template is set as the current process template in the store.
 * 
 * The component takes the following props:
 * - setProcessTemplate: a function to set the chosen process template as the current process template in the store
 * - buttonName: the name of the button that opens the popover
 * - includeInactives: whether to include inactive forms in the fetched process template
 * - fullTemplate: whether to fetch the full process template (including forms) or just the process template without forms
 * - startIcon: an optional icon to display at the start of the button
 * - variant: the variant of the button (outlined, contained, text)
 */
interface ITemplateLoaderProps {
    setProcessTemplate: (template: IProcess) => void
    buttonName: string
    includeInactives: boolean
    fullTemplate?: boolean
    startIcon?: React.ReactNode
    variant?: 'outlined' | 'contained' | 'text'
}

export default function ProcessTemplateLoader({
        setProcessTemplate,
        fullTemplate = false,
        includeInactives,
        startIcon,
        buttonName,
        variant,
    }: ITemplateLoaderProps) {
        
    const { data: templateList } = useGetProcessListByIdQuery("template=true")
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const dispatch = useAppDispatch()

    const chooseTemplateButtonClick= async (process: IProcess) => {
        if (fullTemplate) {
            const fullProcessTemplate = await buildFullProcess({
                process: process,
                dispatch: dispatch,
                includeInactives: includeInactives
            })
            setProcessTemplate(fullProcessTemplate)
        } else {
            setProcessTemplate(process)
        }
    }


    return (
        <>
            <Button
                variant={variant ?? "outlined"}
                fullWidth
                onClick={(event) => {
                    setAnchorEl(event.currentTarget);
                }}
                startIcon={startIcon ?? startIcon}
                children={buttonName}
            />

            {/* Popover for template selection */}
            <ProcessTemplateChooserPopover
                templateList={templateList}
                setAnchorEl={setAnchorEl}
                anchorEl={anchorEl}
                onProcessSelection={chooseTemplateButtonClick}
            />
        </>
    );
}






/* * Function to build a full process object by fetching the process and its forms.
 * @param props - Contains the process to build and the fetch functions.
 * @returns A promise that resolves to the full process object.
 */


interface BuildFullProcessProps {
    process: IProcess;
    dispatch: AppDispatch;
    includeInactives: boolean
}

async function buildFullProcess(props: BuildFullProcessProps): Promise<IProcess>{
    const { process, dispatch, includeInactives } = props;

    let fullProcess: IProcess | undefined
    

    //// fetch process template with given process id. If no process id is given, return undefined
    if (process.process_id) {
        let fetchProcessParams: IFetchProcessBuilder = {
            template: true,
            pid: process.process_id,
            includeInactives: includeInactives
        }
        const response = await fetchProcessBuilder(fetchProcessParams, dispatch)
        fullProcess = response ? structuredClone(response) : undefined
    }

    if (!fullProcess) {
        throw new Error("Could not fetch process template with id " + process.process_id)
    }







    // check for nested child forms and fetch them as well
    const checkForChildForm = (curForm: IForm) => {
        curForm.form_fields?.forEach(field => {
            if (field.field_type === 'form') {
                console.log(field.field_label);
                
                // fetchChildFormBuilder()
            }
        })
    }






    // fetch the root forms for the fetched process template. If no forms are given, return the process template without forms
    let formList = [] as IForm[];
    if (fullProcess.forms && fullProcess.forms.length > 0) {

        for (const form of fullProcess.forms) {
            const formUrlParams: IFetchFormBuilder = {
                template: true,
                pid: process.process_id,
                fid: form.form_id,
                includeInactives: includeInactives
            }
            const response = await fetchFormBuilder(formUrlParams, dispatch)
            if (response) formList.push(structuredClone(response))
        }

    }
    fullProcess.forms = formList

    console.log("Proc: ",fullProcess.forms[1].form_fields[2]);
    

    return fullProcess;
}




export interface ProcessTemplateChooserProps {
  templateList: IProcess[] | undefined
  setAnchorEl: (event: HTMLButtonElement | null) => void;
  anchorEl: HTMLButtonElement | null;
  onProcessSelection: (curProcess: IProcess) => void | Promise<void>
}

export function ProcessTemplateChooserPopover(props: ProcessTemplateChooserProps) {
  // these hooks are needed in order to make a smooth size. Without the stack will shrink to it's default size before it will stop beein rendered
  const [width, setWidth] = useState(props.anchorEl?.clientWidth)
  useEffect(() => {
    if (props.anchorEl)
      setWidth(props.anchorEl.clientWidth)
  }, [props.anchorEl])


  

  return (
    <Popover
        open={Boolean(props.anchorEl)}
        onClose={() => props.setAnchorEl(null)}
        anchorEl={props.anchorEl}
        anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'left',
        }}
    >
      <Stack 
        spacing={2} 
        sx= {{width: width}}
    >
      {(props.templateList ?? []).map((curProcess: IProcess) => {
        return(
          <Button
            key={curProcess.process_id}
            size='small'
            variant='text'
            fullWidth
            onClick={() => {
                props.onProcessSelection(curProcess)
                props.setAnchorEl(null)
            }}
          >
            {curProcess.process_name}
          </Button>
        )
      })}
      </Stack>
    </Popover>
  )

}




