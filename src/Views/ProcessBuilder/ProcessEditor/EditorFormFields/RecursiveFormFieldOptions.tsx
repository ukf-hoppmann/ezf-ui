import { AccountTree } from "@mui/icons-material";
import { Button, IconButton, Stack, Typography } from "@mui/material";
import { useEffect, useMemo } from "react";
import { IFormField } from "../../../../Redux/Entities/ProcessManagerEntities";
import { useBaseOutlet } from "../../../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider";
import { useProcessBuilderContext } from "../../ProcessBuilderContext";
import { findFormById } from "../../ProcessBuilderUtils";
import { SingleFormEditor } from "../SingleFormEditor";
import { useTranslation } from "react-i18next";

interface FormRecursionEditProps {
	curField: IFormField;
}

export function FormRecursionEdit(props: FormRecursionEditProps) {
	const { curField } = props;
	const { setBaseContent } = useBaseOutlet();
	const { openChildForm, curFormTemplate } = useProcessBuilderContext();

	return (
		<>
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
				<AccountTree fontSize="large" />
			</IconButton>
		</>
	);
}

function RecursiveFormFieldOptions({ curField }: FormRecursionEditProps) {
	const { setBaseContent } = useBaseOutlet();
	const {processTemplate, curFormTemplate, closeCurrentForm, navigationStack, currentFormLocation } =
		useProcessBuilderContext();
	const {t} = useTranslation();


    // manage the displayed name for the recursive field form
    const displayedField = useMemo(() => {
		if (currentFormLocation?.kind !== "child") {
			return curField;
		}

		const parentForm = findFormById(
			processTemplate,
			currentFormLocation.parentFormId,
		);

		if (!parentForm) {
			return curField;
		}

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
			<Typography variant="h5" >
				{t('builder.general.formFieldName') + ": " + displayedField.field_label}
			</Typography>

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
					children={"Close Child Form"}
				/>

			</Stack>
		</>
	);
}