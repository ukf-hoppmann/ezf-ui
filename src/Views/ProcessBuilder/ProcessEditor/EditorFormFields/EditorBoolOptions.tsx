import { Check, CheckBoxOutlineBlank, Clear } from "@mui/icons-material";
import { Grid, IconButton } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FieldOptionTypes, IFormField } from "../../../../Redux/Entities/ProcessManagerEntities";
import { useProcessBuilderContext } from "../../ProcessBuilderContext/ProcessBuilderContext";
import { EditorToolTip } from "./BasePreviewField";



export function BoolPresetOption({curField}: {curField: IFormField}) {

    const {setFieldOptionActiveStatus, hasFieldOption} = useProcessBuilderContext()
    const {t} = useTranslation()
    const presetTrue = hasFieldOption({fieldId: curField.field_id, fieldOption: FieldOptionTypes.BoolPresetTrue})
    const presetFalse = hasFieldOption({fieldId: curField.field_id, fieldOption: FieldOptionTypes.BoolPresetFalse})
    
    const [preset, setPreset] = useState<boolean | null>(presetTrue ? true : presetFalse ? false : null)





    const childIcon = () => {
        switch (preset) {
            case true:
                return <Check color="primary" fontSize="medium"/>
            case false:
                return <Clear color="primary" fontSize="medium"/>
            case null:
                return <CheckBoxOutlineBlank color="disabled" fontSize="medium"/>
        }
    }



    const handleClick = () => {


        function switchOptionStatus({trueStatus, falseStatus}: {trueStatus: boolean, falseStatus: boolean}) {
            setFieldOptionActiveStatus({
                fieldId: curField.field_id,
                option: FieldOptionTypes.BoolPresetTrue,
                activeStatus: trueStatus
            })
            setFieldOptionActiveStatus({
                fieldId: curField.field_id,
                option: FieldOptionTypes.BoolPresetFalse,
                activeStatus: falseStatus
            })
        }


        switch (preset) {
            case true:
                setPreset(false)
                switchOptionStatus({trueStatus: false, falseStatus: true})


                break
            case false:
                setPreset(null)
                switchOptionStatus({trueStatus: false, falseStatus: false})



                break
            case null:
                setPreset(true)
                switchOptionStatus({trueStatus: true, falseStatus: false})
                break
        }
    }



    return (
        <Grid>
            <EditorToolTip
                header={t("builder.editorButtons.booleanPreset.label")}
                body={t("builder.editorButtons.booleanPreset.tooltip")}
            >
                <IconButton 
                    onClick={handleClick}
                    children={childIcon()}
                />

                {/* <IconButton
                    onClick={handleClick}
                    color={preset === true ? "success" : preset === false ? "error" : "default"}
                >
                    {preset === true && <Check />}
                    {preset === false && <Clear />}
                    {preset === null && <CheckBoxOutlineBlank />}
                </IconButton> */}

            </EditorToolTip>
        </Grid>
    )


}