import { Grid, IconButton } from "@mui/material";
import { FieldOptionTypes, IFormField } from "../../../../Redux/Entities/ProcessManagerEntities";
import { EditorToolTip } from "./BasePreviewField";
import { useProcessBuilderContext } from "../../ProcessBuilderContext/ProcessBuilderContext";
import { Looks3, LooksTwo } from "@mui/icons-material";
import { useTranslation } from "react-i18next";



export function ThreeStateOption({curField}: {curField: IFormField}) {

    const {setFieldOptionActiveStatus, hasFieldOption} = useProcessBuilderContext()
    const {t} = useTranslation()
    const isThreeState = hasFieldOption({fieldId: curField.field_id, fieldOption: FieldOptionTypes.ThreeStateBoolean})
    console.log("Is three state", isThreeState);
    
    return (
        <Grid>
            <EditorToolTip
                header={t("builder.editorButtons.threeValueBoolean.label")}
                body={t("builder.editorButtons.threeValueBoolean.tooltip")}
            >
                <IconButton 
                    onClick={() => {
                        setFieldOptionActiveStatus({
                            fieldId: curField.field_id,
                            option: FieldOptionTypes.ThreeStateBoolean,
                            activeStatus: !isThreeState
                        })
                    }}
                    children={
                        isThreeState
                            ? <Looks3 color="primary" />
                            : <LooksTwo color="disabled"/>
                    }
                />

            </EditorToolTip>
        </Grid>
    )


}