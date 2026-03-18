import { IconButton, MenuItem, TextField, Tooltip } from "@mui/material"
import { IConfirmationModalInfo } from "../../../Redux/Entities/ModalEntities"
import { slotPropsBuilder, slotPropsChoices } from "../../../Redux/Styling/SlotProps"
import { useAppDispatch } from "../../../Redux/ReduxStore"
import { confirmationModalThunkWithBodyRenderer } from "../../../Redux/LoggingAndUserinteractions/ModalThunk"
import { IForm } from "../../../Redux/Entities/ProcessManagerEntities"
import { DriveFileMove } from "@mui/icons-material"
import { useFieldTemplateContext, useFormTemplateContext, useProcessTemplateContext } from "../ProcessBuilderContext"


interface MoveToFormButtonProps {
    curField: any
}


export function MoveToFormButton(props: MoveToFormButtonProps) {
    
    const {curField} = props
    const {processTemplate} = useProcessTemplateContext()
    const {curFormTemplate } = useFormTemplateContext()
    const {moveFieldToForm} = useFieldTemplateContext()
    const dispatch = useAppDispatch()


    const onMoveToOtherFormButtonClick = async (): Promise<void> => {

        const confirmationObject = {
            modalHeader: "Move field to another form.",
            alertType: undefined
        } as IConfirmationModalInfo


        interface IReturnData {
            selectedForm: string
        }


        const moveFieldModalBody = (returnValues: IReturnData) => {

            return (
                <TextField
                    select
                    fullWidth
                    label={"Choose the target form."}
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
            )
        }

        const response = await dispatch(confirmationModalThunkWithBodyRenderer(confirmationObject, moveFieldModalBody, {selectedForm: ''} as IReturnData))
        
        if (response.buttonSelection) {
            const responseData = response.data as IReturnData
            const targetFormId = responseData.selectedForm
            if (!!!targetFormId || targetFormId === curFormTemplate.form_id) return // nothing to do
            moveFieldToForm(targetFormId, curFormTemplate.form_id, curField)
        }
    }



    return (
        <Tooltip title="Move field to another form" arrow>
            <IconButton
                children={
                    <DriveFileMove fontSize="large" />}
                onClick={onMoveToOtherFormButtonClick}
            />
        </Tooltip>
    )



}