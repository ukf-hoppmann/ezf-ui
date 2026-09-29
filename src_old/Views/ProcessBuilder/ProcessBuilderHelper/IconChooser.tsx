import { JSX } from "@emotion/react/jsx-runtime";
import { AccountTree, LooksOne, QuestionMark } from "@mui/icons-material";
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ArrowDropDownCircleIcon from '@mui/icons-material/ArrowDropDownCircle';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import NumbersIcon from '@mui/icons-material/Numbers';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import ToggleOnIcon from '@mui/icons-material/ToggleOn';
import { FieldTypes } from "../../../Redux/Entities/ProcessManagerEntities";



export function GetFieldIcon({ fieldType, size }: { fieldType: FieldTypes, size?: "small" | "medium" | "large" }): JSX.Element {

    const iconSize = size ?? "medium"

    switch (fieldType) {
        case FieldTypes.DateTime:
            return <AccessTimeIcon fontSize={iconSize} />
            // return <>🕒</>
        
        case FieldTypes.Date:
            return <CalendarMonthIcon fontSize={iconSize} />
            // return <>📅</>
        
        case FieldTypes.Bool:
            return <ToggleOnIcon fontSize={iconSize} />
            // return <>✅</>

        case FieldTypes.Integer:
            return <LooksOne fontSize={iconSize} />
            // return <>#️⃣</>
            
        case FieldTypes.Float:
            return <NumbersIcon fontSize={iconSize} />  

        case FieldTypes.Enum:
            return <ArrowDropDownCircleIcon fontSize={iconSize} />
            // return <>🔽</>

        case FieldTypes.String:
            return <TextFieldsIcon fontSize={iconSize} />
            // return <>🅰️</>
        
        case FieldTypes.Form:
            return <AccountTree fontSize={iconSize} />
            // return <>🔁</>

        default:
            return <QuestionMark />
            // return <>❓</>
    }

}