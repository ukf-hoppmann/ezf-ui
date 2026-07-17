import { AccountTree, EditNote, ListAlt, LooksOneRounded } from "@mui/icons-material";
import { Button, Divider, Grid, IconButton, Stack, Typography } from "@mui/material";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { FieldOptionTypes, IFieldOption, IFormField } from "../../../../Redux/Entities/ProcessManagerEntities";
import { useBaseOutlet } from "../../../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider";
import { useProcessBuilderContext } from "../../ProcessBuilderContext/ProcessBuilderContext";
import { findFormById } from "../../ProcessBuilderContext/ProcessBuilderUtils";
import { SingleFormEditor } from "../SingleFormEditor";
import { EditorToolTip } from "./BasePreviewField";

interface FormRecursionEditProps {
	curField: IFormField;
}

export function FormRecursionEdit(props: FormRecursionEditProps) {
	const { curField } = props;
	const { setBaseContent } = useBaseOutlet();
	const { openChildForm, curFormTemplate } = useProcessBuilderContext();
	const {t} = useTranslation()

	return (
		<>
			<SingelFormOption curField={curField} />
			<IconButton
				onClick={() => {
					openChildForm({
						parentFormId: curFormTemplate?.form_id ?? "",
						parentFieldId: curField.field_id,
					});
					setBaseContent(
						<RecursiveFormFieldOptions curField={curField} />,
					);
				}}
			>
				<EditorToolTip
					header={t('builder.editorButtons.editChildForm.label')}
					body={t('builder.editorButtons.editChildForm.tooltip')}
				>
					<EditNote fontSize="large"  />
				</EditorToolTip>

			</IconButton>
		</>
	);
}


/**
 * This component is responsible for rendering the options for a recursive form field, which includes rendering the child form editor and providing a button to close the child form and return to the parent form. It also manages the displayed name for the recursive field form based on the current navigation location in the process builder.
 * 
 * @param props - The properties for the RecursiveFormFieldOptions component.
 * @param props.curField - The current form field that is being edited, which is a recursive field containing a child form.
 * @param param0 
 * @returns 
 */
function RecursiveFormFieldOptions({ curField }: FormRecursionEditProps) {
	const { setBaseContent } = useBaseOutlet();
	const {processTemplate, curFormTemplate, closeCurrentForm, navigationStack, currentFormLocation } = useProcessBuilderContext();
	const {t} = useTranslation()

    // manage the displayed name for the recursive field form
    const displayedField = useMemo(() => {
		if (currentFormLocation?.kind !== "child") {
			return curField;
		}

		const parentForm = findFormById(
			processTemplate,
			currentFormLocation.parentFormId,
		);

		if (!parentForm) return curField;

		return (
			(parentForm.form_fields ?? []).find(
				(field) => field.field_id === currentFormLocation.parentFieldId,
			) ?? curField
		);
	}, [currentFormLocation, processTemplate, curField]);


    useEffect(() => {
        if (navigationStack.length === 0) {
            setBaseContent(null);
        }
	}, [navigationStack]);

	
	return (
		<>
			<Typography 
				variant="h5" 
				sx={{
					display: "flex",
					alignItems: "center",
					gap: 1,
				}}
			>
				<AccountTree fontSize="large"/>
				{displayedField.field_label}
			</Typography>

			<Divider sx={{my: 2}}/>

			<SingleFormEditor key={curFormTemplate?.form_id} />

			<Stack
				direction="row"
				spacing={2}
				sx={{justifyContent: 'left'}}
				style={{ marginTop: "10px" }}
			>
				<Button
					variant="contained"
					color="primary"
					onClick={() => {
						closeCurrentForm()
					}}
					children={t('general.buttons.goBack')}
				/>

			</Stack>
		</>
	);
}






function SingelFormOption({curField}: {curField: IFormField}) {
	const {t} = useTranslation()
	const {setFieldOptionActiveStatus} = useProcessBuilderContext()
	const isSingelForm = curField.field_options?.some((option: IFieldOption) => option.option === FieldOptionTypes.SingleChildFormValue && option.active === true) ?? false

	return(
		<Grid>
			<EditorToolTip
				header={t("builder.editorButtons.singleChildForm.label")}
				body={t("builder.editorButtons.singleChildForm.tooltip")}
			>
				<IconButton
						onClick={() => {
							setFieldOptionActiveStatus({
								fieldId: curField.field_id,
								optionUpdates: [
									{
										option: FieldOptionTypes.SingleChildFormValue,
										activeStatus: !isSingelForm,
									},
								],
							})
						}}
					>
						{isSingelForm 
							? <LooksOneRounded color="primary" fontSize="medium" /> 
							: <ListAlt color="disabled" fontSize="medium" />
						}
						
					</IconButton>
			</EditorToolTip>
		</Grid>
	)
}