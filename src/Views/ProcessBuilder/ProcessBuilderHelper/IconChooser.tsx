import { JSX } from "@emotion/react/jsx-runtime"
import { IFieldTypes } from "../../../Redux/Entities/ProcessManagerEntities"





export function GetFieldIcon({ fieldType }: { fieldType: IFieldTypes }): JSX.Element {
    switch (fieldType) {
        case 'datetime':
            return <>🕒</>
        
        case 'date':
            return <>📅</>
        
        case 'bool':
            return <>✅</>

        case 'integer':
        case 'float':
            return <>🔢</>

        case 'enum':
            return <>🔽</>

        case 'str':
            return <>🅰️</>
        
        default:
            return <>❓</>
    }

}