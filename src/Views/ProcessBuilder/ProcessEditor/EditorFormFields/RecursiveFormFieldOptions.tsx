import { AccountTree } from "@mui/icons-material";
import { Button, Grid, IconButton, Stack } from "@mui/material";
import { IFormField } from "../../../../Redux/Entities/ProcessManagerEntities";
import { useBaseOutlet } from "../../../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider";
import { useProcessBuilderContext } from "../../ProcessBuilderContext";
import { SingleFormeditor } from "../SingleFormEditor";
import { useEffect, useMemo } from "react";
import { findFormById } from "../../ProcessBuilderUtils";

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
	const {processTemplate, curFormTemplate, closeCurrentForm, navigationStack, setCurFormTemplate, currentFormLocation } =
		useProcessBuilderContext();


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
		console.log("NavigationStack: ", navigationStack);
        if (navigationStack.length === 0) {
            setBaseContent(null);
        }
	}, [navigationStack]);

	


	const onBackButtonClick = () => {
		closeCurrentForm();

	};


	return (
		<>
			<h1>{"Form field: " + displayedField.field_label}</h1>

			<SingleFormeditor key={curFormTemplate?.form_id} />

			<Stack
				direction="row"
				spacing={2}
				justifyContent="left"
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

				{/* <Button
					variant="contained"
					color="primary"
					onClick={() => {
						onBackButtonClick();
					}}
					children={"Save and Close"}
				/> */}
			</Stack>
		</>
	);
}