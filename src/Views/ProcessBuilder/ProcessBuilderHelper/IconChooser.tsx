import { JSX } from "@emotion/react/jsx-runtime"
import { IFieldTypes } from "../../../Redux/Entities/ProcessManagerEntities"
import NumbersIcon from '@mui/icons-material/Numbers';
import { LooksOne } from "@mui/icons-material";
import ToggleOnIcon from '@mui/icons-material/ToggleOn';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import ArrowDropDownCircleIcon from '@mui/icons-material/ArrowDropDownCircle';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';



export function GetFieldIcon({ fieldType }: { fieldType: IFieldTypes }): JSX.Element {
    switch (fieldType) {
        case 'datetime':
            return <AccessTimeIcon />
            // return <>🕒</>
        
        case 'date':
            return <CalendarMonthIcon />
            // return <>📅</>
        
        case 'bool':
            return <ToggleOnIcon />
            // return <>✅</>

        case 'integer':
            return <LooksOne />
            // return <>#️⃣</>
            
        case 'float':
            return <NumbersIcon />  

        case 'enum':
            return <ArrowDropDownCircleIcon />
            // return <>🔽</>

        case 'str':
            return <TextFieldsIcon />
            // return <>🅰️</>
        
        default:
            return <>❓</>
    }

}