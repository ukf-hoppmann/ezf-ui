import { Box } from "@mui/material";
import { IProcess } from "../../Redux/Entities/ProcessManagerEntities";


interface ElementChooserProps {
    setProcessTemplate: (template: IProcess) => void;
}



export default function ElementChooser(props: ElementChooserProps) {

    const { setProcessTemplate } = props;

    return (

        <Box>
            
            <h2>Choose an Element</h2>
            {/* Add your element chooser content here */}


            
        </Box>

    );
}



