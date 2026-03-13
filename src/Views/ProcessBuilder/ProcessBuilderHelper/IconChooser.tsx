import { JSX } from "@emotion/react/jsx-runtime";
import { AccountTree, LooksOne, QuestionMark } from "@mui/icons-material";
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ArrowDropDownCircleIcon from '@mui/icons-material/ArrowDropDownCircle';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import NumbersIcon from '@mui/icons-material/Numbers';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import ToggleOnIcon from '@mui/icons-material/ToggleOn';
import { IFieldTypes } from "../../../Redux/Entities/ProcessManagerEntities";



export function GetFieldIcon({ fieldType, size }: { fieldType: IFieldTypes, size?: "small" | "medium" | "large" }): JSX.Element {

    const iconSize = size ?? "medium"

    switch (fieldType) {
        case 'datetime':
            return <AccessTimeIcon fontSize={iconSize} />
            // return <>🕒</>
        
        case 'date':
            return <CalendarMonthIcon fontSize={iconSize} />
            // return <>📅</>
        
        case 'bool':
            return <ToggleOnIcon fontSize={iconSize} />
            // return <>✅</>

        case 'integer':
            return <LooksOne fontSize={iconSize} />
            // return <>#️⃣</>
            
        case 'float':
            return <NumbersIcon fontSize={iconSize} />  

        case 'enum':
            return <ArrowDropDownCircleIcon fontSize={iconSize} />
            // return <>🔽</>

        case 'str':
            return <TextFieldsIcon fontSize={iconSize} />
            // return <>🅰️</>
        
        case 'form':
            return <AccountTree fontSize={iconSize} />
            // return <>🔁</>

        default:
            return <QuestionMark />
            // return <>❓</>
    }

}