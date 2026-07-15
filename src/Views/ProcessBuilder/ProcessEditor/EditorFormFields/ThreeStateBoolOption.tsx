import { Grid, IconButton } from "@mui/material";
import { FieldOptionTypes, IFormField } from "../../../../Redux/Entities/ProcessManagerEntities";
import { EditorToolTip } from "./BasePreviewField";
import { useProcessBuilderContext } from "../../ProcessBuilderContext/ProcessBuilderContext";



export function ThreeStateOption(curField: IFormField) {

    const {setFieldOptionActiveStatus, hasFieldOption} = useProcessBuilderContext()
    const isThreeState = hasFieldOption({fieldId: curField.field_id, fieldOption: FieldOptionTypes.ThreeStateBoolean})
    console.log("Is three state", isThreeState);
    
    return (
        <Grid>
            <EditorToolTip
                header="HI"
                body="HO"
            >
                <IconButton 
                    onClick={() => {
                        setFieldOptionActiveStatus({
                            fieldId: curField.field_id,
                            option: FieldOptionTypes.ThreeStateBoolean,
                            activeStatus: !isThreeState
                        })
                    }}
                />

            </EditorToolTip>
        </Grid>
    )


}