import { Button, Popover, Stack } from "@mui/material";
import React, { useEffect, useState } from "react";
import { IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { patientManagerApi, useGetProcessListByIdQuery } from "../../../Redux/PatientManager/PatientManagerApi";
import { AppDispatch, useAppDispatch } from "../../../Redux/ReduxStore";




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


export interface IFetchFormBuilder{
    template: boolean
    pid: string
    fid: string
}

export async function fetchFormBuilder(
    props: IFetchFormBuilder,
    dispatch: AppDispatch
) : Promise<IForm | undefined> {

    let fetchParams = []
    props.template ? fetchParams.push("template=true") : fetchParams.push("template=false")
    if (props.pid) {fetchParams.push("pid=" + props.pid)}
    if (props.fid) {fetchParams.push("fid=" + props.fid)}

    try {
        const response = await dispatch(patientManagerApi.endpoints.getFormById.initiate(fetchParams.join("&"))).unwrap()
        return response
    } catch {
        return undefined
    }
    
}





interface ITemplateLoaderProps {
    setProcessTemplate: (template: IProcess) => void
    buttonName: string
    fullTemplate?: boolean
    startIcon?: React.ReactNode
    variant?: 'outlined' | 'contained' | 'text'
}

export default function ProcessTemplateLoader({
        setProcessTemplate,
        fullTemplate = false,
        startIcon,
        buttonName,
        variant
    }: ITemplateLoaderProps) {
        
    const { data: templateList } = useGetProcessListByIdQuery("template=true")
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const dispatch = useAppDispatch()

    const chooseTemplateButtonClick= async (process: IProcess) => {
        if (fullTemplate) {
            const fullProcessTemplate = await buildFullProcess({
                process: process,
                dispatch: dispatch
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
    // fetchProcess: ReturnType<typeof useLazyGetProcessByIdQuery>[0],
    // fetchForm: ReturnType<typeof useLazyGetFormByIdQuery>[0]
}

async function buildFullProcess(props: BuildFullProcessProps): Promise<IProcess>{
    // const { process, fetchProcess, fetchForm } = props;
    const { process, dispatch } = props;

    let fullProcess: IProcess | undefined
    

    //// fetch process template with given process id. If no process id is given, return undefined
    if (process.process_id) {
        let fetchParams = {
            template: true,
            pid: process.process_id,
            includeInactives: true
        }
        const response = await fetchProcessBuilder(fetchParams, dispatch)
        fullProcess = response ? structuredClone(response) : undefined
    }

    if (!fullProcess) {
        throw new Error("Could not fetch process template with id " + process.process_id)
    }


    let formList = [] as IForm[];
    if (fullProcess.forms && fullProcess.forms.length > 0) {

        for (const form of fullProcess.forms) {
            const formUrlParams = {
                template: true,
                pid: process.process_id,
                fid: form.form_id
            }
            const response = await fetchFormBuilder(formUrlParams, dispatch)
            if (response) formList.push(structuredClone(response))
        }

    }
    fullProcess.forms = formList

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
      <Stack spacing={2} width={width}>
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




