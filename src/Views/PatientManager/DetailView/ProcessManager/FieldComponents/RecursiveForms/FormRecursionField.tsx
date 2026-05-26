/**
 * Renders a button for a recursive form field, allowing users to open a modal containing a nested form.
 *
 * @component
 * @param {IFieldProps} props - The properties for the field component.
 * @param {IFormField} props.field - The form field to render.
 * @param {(field: IFormField) => void} props.persistField - Callback to persist the field value.
 * @returns {JSX.Element} The rendered button for the recursive form field.
 */

/**
 * Opens a confirmation modal containing a nested form component.
 *
 * @async
 * @param {string} formId - The ID of the form to fetch and display.
 * @param {string} curProcessId - The current process ID.
 * @param {AppDispatch} dispatch - The Redux dispatch function.
 * @returns {Promise<void>} Resolves when the modal is opened.
 */


import { AddCircle } from "@mui/icons-material";
import { Grid, MenuItem, TextField } from "@mui/material";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { v4 as uuidv4 } from 'uuid';
import logger from "../../../../../../General/Logging/logger";
import { IAlertInfo } from "../../../../../../Redux/Entities/ModalEntities";
import { IFieldOption, IFieldValueTypes, IForm, IFormField } from "../../../../../../Redux/Entities/ProcessManagerEntities";
import { setAlertMessage } from "../../../../../../Redux/LoggingAndUserinteractions/UserAlertModalSlice";
import { useAppDispatch, useAppSelector } from "../../../../../../Redux/ReduxStore";
import { slotPropsBuilder, slotPropsChoices } from "../../../../../../Redux/Styling/SlotProps";
import { fetchChildFormBuilder, fetchFormBuilder, IFetchFormBuilder } from "../../../../../Basics/FunctionalElements/TemplateLoader";
import useRecursiveFormApi from "./RecursiveFormApi";
import { RecursiveFormView } from "./RecursiveFormChildView";


/****************************************
 *  Recursive Form Field Component
 ************************
 * 
 * This component renders a button for a recursive form field, allowing users to open a modal containing a nested form.
 * When the button is clicked, it fetches the child form associated with the selected option and displays it in a modal.
 * The component also manages the state of the selected child form and provides an API for updating field values within the recursive form.
 * 
 * Props:
 * - field: The form field object containing metadata about the field (type, value, etc.).
 * - persistField: Callback function to persist the updated field value.
 * 
 * State:
 * - selectedChildFormId: The ID of the currently selected child form to display in the modal.
 * 
 * Functions:
 * - fetchNextForm: Fetches the next child form based on the selected option and adds it to the recursive form list.
 * - updateFieldValue: Updates the value of a field within the current child form and   persists the change by updating the current child form in the recursive form list.
 * 
 * Returns:
 * - A JSX element that renders a Select component for choosing a child form and conditionally renders the RecursiveFormView component for the selected child form.
 * 
 * Note: The component relies on a Redux store to manage the state of the recursive forms and uses Material-UI components for styling.
 */

 interface IFieldProps {
    field: IFormField;
}
 


export default function FormRecursionField (props: IFieldProps) {

    const {field} = props
    const patManagerState = useAppSelector(state => state.patientManager)
    const curProcess = patManagerState.curProcess
    const curForm = patManagerState.curForm
    const dispatch = useAppDispatch()
    const {recursiveFormApi, recursiveFormIdList} = useRecursiveFormApi()
    const { t } = useTranslation();
    

    const [selectedChildFormValueId, setSelectedChildFormValueId] = React.useState<string | undefined>(undefined)
    const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, '-')}`;
    


    const checkForUnsavedChanges = async () => {


        let isPersisted = false

        if (recursiveFormIdList.length > 0) {
            const curFormId = recursiveFormIdList[recursiveFormIdList.length - 1]
            isPersisted = recursiveFormApi.isChildPersistedById(curFormId)
        } else {
            isPersisted = patManagerState.isFormPersisted
        }

        // Make modal to inform of non saved forms
        if (!isPersisted) {

            const alertObject: IAlertInfo = {
                alertType: "warning",
                modalHeader: t('modalChoices.unsavedChanges.modalHeader'),
                userMessage: t('modalChoices.unsavedChanges.userMessage'),
            }
            dispatch(setAlertMessage({ alertObject: alertObject }))
            return false
        }
        return true
    }




    const fetchEmptyTemplateForm = async (formId: string | undefined, parentFormValueId: string | null) => {
        if (!formId) return;

        const fetchParams: IFetchFormBuilder = {
            template: true,
            pid: curProcess?.process_value_id ?? '',
            fid: formId,
            includeInactives: false
        }


        await fetchFormBuilder(fetchParams, dispatch).then((result) => {
            if (result && parentFormValueId) {
                let newForm: IForm = structuredClone(result)
                newForm.form_value_id = uuidv4()
                newForm.parent_form_value_id = parentFormValueId
                
                // add the new form but set it as not persisted since it is a new unsaved form 
                recursiveFormApi.addForm(newForm, false) 
            } else {
                logger({action: "FormRecursionField - fetchEmptyTemplateForm", message: "No form returned from fetchFormBuilder when fetching empty template form for new child form entry. ID: " + formId, element: "FormRecursionField", logLevel: "error"})
            }
        })
    }




    // function to fetch the next form in the recursion and add it to the recursive form list
    const fetchNextForm = async (nextChildId: string, addFormToApi: boolean) => {

        const nextChild = field.child_forms?.find((child) => child.form_value_id === nextChildId)
        nextChild ?? console.error("Selected child form not found in field's child forms list")

        // check if all necessary ids are available to fetch the next form, if not return
        if (
            !nextChild?.form_id
            || !nextChild?.parent_form_value_id
            || !nextChild?.form_value_id
            || !curProcess?.process_value_id

        ) return
        

        // do the actual fetch for the next form and add it to the recursive form list if the fetch was successful
        let fetchedForm: IForm | undefined
        await fetchChildFormBuilder({
            pid: curProcess.process_value_id,
            fid: nextChild.form_id,
            pfvid: nextChild.parent_form_value_id,
            cfvid: nextChild.form_value_id,
            template: false, 
            includeInactives: false
        }, dispatch)
        .then((result: IForm[] | undefined) => {
            if (result && result.length > 0 ) {
                fetchedForm = result[0]
                if (addFormToApi) {
                    setSelectedChildFormValueId(nextChild?.form_value_id)
                    recursiveFormApi.addForm(result[0])
                }
            } else {
                logger({action: "FormRecursionField - fetchNextForm", message: "No form returned from fetchChildFormBuilder for the selected child form. IDs - pid: " + curProcess?.process_value_id + ", fid: " + nextChild?.form_id + ", pfvid: " + nextChild?.parent_form_value_id + ", cfvid: " + nextChild?.form_value_id, element: "FormRecursionField", logLevel: "error"})
            }
        })

        return(fetchedForm ?? undefined)
        
    }

    


    const handleChange = async (selection: string) => {
        
        const isParentSaved = await checkForUnsavedChanges()
        
        if (selection === "No Selection") {
            setSelectedChildFormValueId(undefined)
        } else if (selection === "add-new") {
            if (!isParentSaved) return

            let parentFormValueId: string | null
            if (recursiveFormIdList.length > 0) {
                parentFormValueId = recursiveFormApi.getCurrentFormValueId()
            } else {
                parentFormValueId = curForm?.form_value_id ?? null
            }
            fetchEmptyTemplateForm(field.child_form_id ?? undefined, parentFormValueId)
        } else {
            if (!isParentSaved) return
            fetchNextForm(selection, true)
        }


    }


    /**
     * in case that the childFormValueLabel option is chosen.
     * - for each child value fetch its form
     * - for each form extract the value form the field and save in map
     * - use the map in order to show the field values rather then label + date
     */

    // in case that the childFormValueLabel option is chosen
    const childFormValueLabelId = field.field_options?.find((option: IFieldOption) => option.option === "childFormValueLabel" && option.value && option.value !== 'null')?.value ?? null

    const [childFormValueMap, setChildFormValueMap] = useState<Map<string, IFieldValueTypes>>(new Map());

	const fetchedIdsRef = useRef<Set<string>>(new Set());

	useEffect(() => {
		const loadChildForms = async () => {
			if (!childFormValueLabelId) return;

			const nextMap = new Map(childFormValueMap);

			await Promise.all(
				field.child_forms?.map(async (curChild: IForm) => {
					const formValueId = curChild.form_value_id;

					if (!formValueId) return;

					// Bereits geladen -> skip
					if (fetchedIdsRef.current.has(formValueId)) return;					fetchedIdsRef.current.add(formValueId);

					const nextForm = await fetchNextForm(formValueId, false);

					const matchingField = nextForm?.form_fields?.find(
						(curField: IFormField) =>
							curField.field_id === childFormValueLabelId,
					);

					if (matchingField) {
                        console.log("We've got a match", matchingField);
                        
						nextMap.set(formValueId, matchingField.field_value);
					}
				}) ?? [],
			);
			setChildFormValueMap(nextMap);
		};

		loadChildForms();
	}, [field.child_forms, childFormValueLabelId]);




    // prepare button to open modal with recursive form on click
    return (
		<>
			<TextField
				slotProps={slotPropsBuilder([
					slotPropsChoices.addSeleniumId(seleniumId),
				])}
				select
				fullWidth
				label={field.field_label}
				value={selectedChildFormValueId ?? "No Selection"}
				onChange={(
					event: React.ChangeEvent<
						HTMLInputElement | HTMLTextAreaElement
					>,
				) => {
					console.log(event.target.value);

					handleChange(event.target.value);
				}}
			>
				{[
					<MenuItem key={"none"} value={"No Selection"}>
						{t("builder.fieldTypes.form.emptyOption")}
					</MenuItem>,

					<MenuItem key={"add-new"} value={"add-new"}>
						<Grid
							container
							sx={{ alignItems: "center" }}
							spacing={1}
						>
							<Grid>
								<AddCircle />
							</Grid>
							<Grid>
								{t("builder.fieldTypes.form.addNewOption")}
							</Grid>
						</Grid>
					</MenuItem>,

                    /**
                     * prepare for each child form value an MenuItem entry
                     * if childFieldValueLabel option is chosen extract the corresponding value,
                     * else use combination of label and date
                     */
                    field.child_forms?.map((childForm) => {
                        const formValueId = childForm.form_value_id;

                        return (
                            <MenuItem
                            key={formValueId}
                            value={formValueId}
                            >
                            {formValueId && childFormValueMap.get(formValueId)
                                ? childFormValueMap.get(formValueId)?.toString()
                                : field.field_label +
                                " : " +
                                childForm.created_at?.split(".")[0]}
                            </MenuItem>
                        );
                        }) ?? [],

                    ]}
			</TextField>

			{selectedChildFormValueId &&
			selectedChildFormValueId !== "No Selection" &&
			recursiveFormApi.getFormById(selectedChildFormValueId) ? (
				<RecursiveFormView
					childFormValueId={selectedChildFormValueId}
				/>
			) : null}
		</>
	);
}


interface IFormRecFieldValuesProps {
    curField: IFormField
    childFormValueMap: Map<string, IFieldValueTypes>
}

function FormRecFieldValues({curField, childFormValueMap}: IFormRecFieldValuesProps) {

    const label = (childForm: IForm ) => {
        if (childForm.form_value_id) {
            return childFormValueMap.get(childForm.form_value_id)
        } else {
            return curField.field_label + " : " + childForm.created_at?.split(".")[0]
        }
    }

    // I BREAK SINCE NO MORE FETCHING FROM CHOSEN ALIQUOTS

    return (
        <>

            {...(curField.child_forms?.map((childForm) => (
                <MenuItem key={childForm.form_value_id} value={childForm.form_value_id}>
                    {childForm ? label(childForm)?.toString(): null}
                </MenuItem> 
            ))) ?? [] }

        </>
    )


}