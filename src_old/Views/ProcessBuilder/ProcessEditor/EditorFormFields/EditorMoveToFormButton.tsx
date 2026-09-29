import { DriveFileMove } from "@mui/icons-material"
import { Grid, IconButton, MenuItem, TextField, Tooltip } from "@mui/material"
import { useTranslation } from "react-i18next"
import { IForm } from "../../../../Redux/Entities/ProcessManagerEntities"
import { slotPropsBuilder, slotPropsChoices } from "../../../../Redux/Styling/SlotProps"
import { useModals } from "../../../Basics/RootLayout/Modals/ModalProvider"
import { useProcessBuilderContext } from "../../ProcessBuilderContext/ProcessBuilderContext"
import { ConfirmationBody } from "../../../Basics/RootLayout/Modals/ConfirmationModal"


interface MoveToFormButtonProps {
    curField: any
}


export function MoveToFormButton (props: MoveToFormButtonProps) {
    
    const {curField} = props
    const {processTemplate, curFormTemplate, moveFieldToForm} = useProcessBuilderContext()
    const {t} = useTranslation()
    const {openConfirmationDialogWithBody} = useModals()


    const onMoveToOtherFormButtonClick = async (): Promise<void> => {
        interface IReturnData {
            selectedForm: string
        }

        const moveFieldModalBody: ConfirmationBody<IReturnData> = ({
			data,
			updateData,
		}) => {
			return (
				<Grid sx={{p: 1}}>
					<TextField
						select
						fullWidth
						label={t("builder.editorButtons.moveFieldToFormButton.label")}
						slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable])}
						value={data.selectedForm}
						onChange={(event) => updateData({ selectedForm: event.target.value })}
					>
						{processTemplate.forms.map((form: IForm) => (
							<MenuItem value={form.form_id} key={form.form_id}>
								{form.form_label}
							</MenuItem>
						))}
					</TextField>
				</Grid>
			);
		};


        const response = await openConfirmationDialogWithBody<IReturnData>({
            modalHeader: t("builder.editorButtons.moveFieldToFormButton.modalHeader"),
            initialData: {
                selectedForm: ""
            },
            body: moveFieldModalBody
        }) 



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