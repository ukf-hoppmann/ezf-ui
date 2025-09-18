import { Button, Popover, Stack } from "@mui/material";
import React, { useEffect, useState } from "react";
import { IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { useGetProcessListByIdQuery, useLazyGetFormByIdQuery, useLazyGetProcessByIdQuery, } from "../../../Redux/PatientManager/PatientManagerApi";

interface ITemplateLoaderProps {
    setProcessTemplate: (template: IProcess) => void
    buttonName: string
    fullTemplate?: boolean
    startIcon?: React.ReactNode
}

export default function ProcessTemplateLoader({
        setProcessTemplate,
        fullTemplate = false,
        startIcon,
        buttonName,
    }: ITemplateLoaderProps) {
        
    // const { data: templateList } = useGetTemplateProcessListQuery();
    const { data: templateList } = useGetProcessListByIdQuery("template=true")
    const [ fetchProcess ] = useLazyGetProcessByIdQuery();
    const [ fetchForm ] = useLazyGetFormByIdQuery();
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

    const chooseTemplateButtonClick= async (process: IProcess) => {
        if (fullTemplate) {
            const builtFullTemplate = await buildFullProcess({process, fetchForm, fetchProcess})
            setProcessTemplate(builtFullTemplate)
        } else {
            setProcessTemplate(process)
        }
    }

    return (
        <>
            <Button
                variant="contained"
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
    fetchProcess: ReturnType<typeof useLazyGetProcessByIdQuery>[0],
    fetchForm: ReturnType<typeof useLazyGetFormByIdQuery>[0]
}

async function buildFullProcess(props: BuildFullProcessProps): Promise<IProcess>{
    const { process, fetchProcess, fetchForm } = props;

    let fullProcess = {} as IProcess;

    if (process.process_id) {
        let urlParams = "template=true" 
        urlParams += "&pid=" + process.process_id
        const fetchedProcessData = await fetchProcess(urlParams).unwrap();
        
        // const fetchedProcessData = await fetchProcess({ fetchId: process.process_id, isTemplate: true }).unwrap();
        fullProcess = structuredClone(fetchedProcessData);
    }

    if (fullProcess.forms && fullProcess.forms.length > 0) {
        let formList = [] as IForm[];

        for (const form of fullProcess.forms) {
            let urlParams = "template=true"
            urlParams += "&pid=" + process.process_id 
            urlParams += "&fid=" + form.form_id
            const fetchedFormData = await fetchForm(urlParams).unwrap();
            formList.push(structuredClone(fetchedFormData));
        }
        fullProcess.forms = formList;
    } else {
        fullProcess.forms = [];
    }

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