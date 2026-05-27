import { Grid, IconButton, MenuItem, TextField, Tooltip } from "@mui/material"
import { IConfirmationModalInfo } from "../../../../Redux/Entities/ModalEntities"
import { slotPropsBuilder, slotPropsChoices } from "../../../../Redux/Styling/SlotProps"
import { useAppDispatch } from "../../../../Redux/ReduxStore"
import { confirmationModalThunkWithBodyRenderer } from "../../../../Redux/LoggingAndUserinteractions/ModalThunk"
import { IForm } from "../../../../Redux/Entities/ProcessManagerEntities"
import { DriveFileMove } from "@mui/icons-material"
import { useProcessBuilderContext } from "../../ProcessBuilderContext/ProcessBuilderContext"
import { useTranslation } from "react-i18next"


interface MoveToFormButtonProps {
    curField: any
}


export function MoveToFormButton (props: MoveToFormButtonProps) {
    
    const {curField} = props
    const {processTemplate, curFormTemplate, moveFieldToForm} = useProcessBuilderContext()
    const dispatch = useAppDispatch()
    const {t} = useTranslation()


    const onMoveToOtherFormButtonClick = async (): Promise<void> => {

        const confirmationObject: IConfirmationModalInfo = {
            modalHeader: t("builder.editorButtons.moveFieldToFormButton.modalHeader"),
            alertType: undefined
        }


        interface IReturnData {
            selectedForm: string
        }


        const moveFieldModalBody = (returnValues: IReturnData) => {

            return (
                <Grid>
                    <TextField
                        select
                        fullWidth
                        label={t("builder.editorButtons.moveFieldToFormButton.label")}
                        slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable])}
                        defaultValue={''}
                        onChange={(e) => returnValues.selectedForm = e.target.value as string}
                        children={
                            processTemplate.forms.map((form: IForm) => {
                                return(
                                    <MenuItem
                                        value={form.form_id}
                                        key={form.form_id}
                                        children={form.form_label}
                                    />
                                )
                            })
                        }   
                    />
                </Grid>
            )
        }

        const response = await dispatch(confirmationModalThunkWithBodyRenderer(confirmationObject, moveFieldModalBody, {selectedForm: ''} as IReturnData))
        
        if (response.buttonSelection) {
            const responseData = response.data as IReturnData
            const targetFormId = responseData.selectedForm
            if (!!!targetFormId || !!!curFormTemplate || targetFormId === curFormTemplate.form_id) return // nothing to do
            moveFieldToForm(targetFormId, curFormTemplate.form_id, curField)
        }
    }



    return (
        <Tooltip 
            title={t("builder.editorButtons.moveFieldToFormButton.tooltip")}
            arrow
            enterDelay={1000}
            enterNextDelay={1000}
        >
            <IconButton
                children={
                    <DriveFileMove fontSize="medium" />}
                onClick={onMoveToOtherFormButtonClick}
            />
        </Tooltip>
    )



}