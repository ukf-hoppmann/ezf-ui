import { Button } from "@mui/material";
import { useState } from "react";
import { IForm, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { useGetTemplateProcessListQuery, useLazyGetFormByIdQuery, useLazyGetProcessByIdQuery } from "../../Redux/PatientManager/PatientManagerApi";
import TemplateChooserPopover from "../PatientManager/PatientDetail/ProcessManager/ProcessTemplateChooser";

interface ITemplateLoaderProps {
    setProcessTemplate: (template: IProcess) => void
}

export default function TemplateLoader(props: ITemplateLoaderProps) {
    const {setProcessTemplate} = props
    const { data: templateList } = useGetTemplateProcessListQuery();
    const [ fetchProcess ] = useLazyGetProcessByIdQuery();
    const [ fetchForm ] = useLazyGetFormByIdQuery();
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

    const chooseTemplateButtonClick= async (process: IProcess) => {
        const fullTemplate = await buildFullProcess({process, fetchForm, fetchProcess})
        setProcessTemplate(fullTemplate)
    }

    return (
        <>
            <Button
                variant="contained"
                fullWidth
                onClick={(event) => {
                    setAnchorEl(event.currentTarget);
                }}
            > Choose template </Button>

            {/* Popover for template selection */}
            <TemplateChooserPopover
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
        // console.log("Fetching process data for ID:", process.process_id);
        const fetchedProcessData = await fetchProcess({ fetchId: process.process_id, isTemplate: true }).unwrap();
        // console.log("Fetched process data:", fetchedProcessData);
        fullProcess = structuredClone(fetchedProcessData);
    }

    if (fullProcess.forms && fullProcess.forms.length > 0) {
        let formList = [] as IForm[];

        for (const form of fullProcess.forms) {
            const fetchedFormData = await fetchForm({ isTemplate: true, fetchId: process.process_id, formId: form.form_id }).unwrap();
            formList.push(structuredClone(fetchedFormData));
        }
        fullProcess.forms = formList;
    } else {
        fullProcess.forms = [];
    }

    return fullProcess;
}