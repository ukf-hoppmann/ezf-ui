import { Box } from "@mui/material";
import { useGetFormListByProcessIdQuery } from "../../Redux/Api/ProcessManager/ProcessManagerApi";

interface ProcessComponentProps {
    processId: string;
}
export default function ProcessComponent(props: ProcessComponentProps) {
    const { processId } = props;

    const formList = useGetFormListByProcessIdQuery(processId);
    
    
    
    return (
        <Box sx={{background: 'red'}}>
            {formList.data && formList.data.forms && formList.data.forms.map((form) => {
                return (
                    <Box key={form.form_id}>
                        {form.form_name}
                    </Box>
                )
            })}
        </Box>
            
    )
}