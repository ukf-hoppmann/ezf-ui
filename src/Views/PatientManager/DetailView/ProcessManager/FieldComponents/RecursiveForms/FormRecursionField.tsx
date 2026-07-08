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


import { AddCircle, } from "@mui/icons-material";
import { Grid, MenuItem, TextField } from "@mui/material";
import React, { ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { v4 as uuidv4 } from 'uuid';
import logger from "../../../../../../General/Logging/logger";
import { FieldOptionTypes, IFieldOption, IFieldValueTypes, IForm, IFormField } from "../../../../../../Redux/Entities/ProcessManagerEntities";
import { useAppDispatch, useAppSelector } from "../../../../../../Redux/ReduxStore";
import { slotPropsBuilder, slotPropsChoices } from "../../../../../../Redux/Styling/SlotProps";
import { fetchChildFormBuilder, fetchFormBuilder, IFetchFormBuilder } from "../../../../../Basics/FunctionalElements/TemplateLoader";
import { useModals } from "../../../../../Basics/RootLayout/Modals/ModalProvider";
import useRecursiveFormApi, { UseRecursiveFormApiReturnType } from "./RecursiveFormApi";
import { RecursiveFormView } from "./RecursiveFormChildView";


/****************************************
 *  Recursive Form Field Component
 ****************************************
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
    recursiveFormController: UseRecursiveFormApiReturnType
}
 


export default function FormRecursionField (props: IFieldProps) {

    const {field, recursiveFormController} = props
    const patManagerState = useAppSelector(state => state.patientManager)
    const curProcess = patManagerState.curProcess
    const dispatch = useAppDispatch()
    const {recursiveFormApi, recursiveFormIdList} = recursiveFormController
    const { openAlert } = useModals()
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

            openAlert({
                alertType: "warning",
                userMessage: t('errors.unsavedChanges.userMessage'),
                detailedMessage: t('errors.unsavedChanges.detailedMessage')
            })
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
                setSelectedChildFormValueId(newForm.form_value_id)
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


    const isSingleChildForm = field.field_options?.some(
        (option: IFieldOption) =>
            option.option === FieldOptionTypes.SingleChildFormValue
    ) ?? false;
    



    return (
        <>
            {
                isSingleChildForm  
                    ? <SingleValueRecursion 
                        field={field}
                        seleniumId={seleniumId}
                        selectedChildFormValueId={selectedChildFormValueId}
                        checkForUnsavedChanges={checkForUnsavedChanges}
                        fetchEmptyTemplateForm={fetchEmptyTemplateForm}
                        fetchNextForm={fetchNextForm}
                    />

                    : <MultiValueRecursion 
                        field={field}
                        seleniumId={seleniumId}
                        checkForUnsavedChanges={checkForUnsavedChanges}
                        fetchEmptyTemplateForm={fetchEmptyTemplateForm}
                        fetchNextForm={fetchNextForm}
                        setSelectedChildFormValueId={setSelectedChildFormValueId}
                        selectedChildFormValueId={selectedChildFormValueId}
                        recursiveFormController={recursiveFormController}
                    />
            }
        
        </>

    )
}





interface ISingleValueRecursion {
    field: IFormField
    seleniumId: string
    selectedChildFormValueId: string | undefined
    checkForUnsavedChanges: () => Promise<boolean>
    fetchNextForm: (nextChildId: string, addFormToApi: boolean) => Promise<IForm | undefined>
    fetchEmptyTemplateForm: (formId: string | undefined, parentFormValueId: string | null) => Promise<void>
}


function SingleValueRecursion(props: ISingleValueRecursion) {

    const {field, seleniumId, checkForUnsavedChanges, fetchNextForm, fetchEmptyTemplateForm} = props

    const curForm =  useAppSelector(state => state.patientManager.curForm)
    const {recursiveFormApi, recursiveFormIdList} = useRecursiveFormApi()


    const handelClick = async () => {
        const isParentSaved = await checkForUnsavedChanges()
        if (!isParentSaved) return

        if (field.child_forms && field.child_forms?.length > 0){
            if (!field.child_forms[0].form_value_id) return
            fetchNextForm(field.child_forms[0].form_value_id, true)
        } else {
            let parentFormValueId: string | null
            if (recursiveFormIdList.length > 0) {
                parentFormValueId = recursiveFormApi.getCurrentFormValueId()
            } else {
                parentFormValueId = curForm?.form_value_id ?? null
            }
            fetchEmptyTemplateForm(field.child_form_id ?? undefined, parentFormValueId)
        }
        

    }



    return (

		<TextField
			slotProps={slotPropsBuilder([
				slotPropsChoices.addSeleniumId(seleniumId),
                slotPropsChoices.addCustom({
                    slotName: "input",
                    propObjects: [
                        {key: "readOnly", value: true},
                    ]
                })
			])}
			fullWidth
			label={field.field_label}
			value={field.field_label}
            onClick={async () => {
                handelClick()
            }}
		/>
	);



}







interface IMultiValueRecursion {
    field: IFormField
    seleniumId: string
    checkForUnsavedChanges: () => Promise<boolean>
    fetchEmptyTemplateForm: (formId: string | undefined, parentFormValueId: string | null) => Promise<void>
    fetchNextForm: (nextChildId: string, addFormToApi: boolean) => Promise<IForm | undefined>
    setSelectedChildFormValueId: React.Dispatch<React.SetStateAction<string | undefined>>
    selectedChildFormValueId: string | undefined
    recursiveFormController: UseRecursiveFormApiReturnType
}
function MultiValueRecursion (props: IMultiValueRecursion) {
    
    const {field, seleniumId, checkForUnsavedChanges, fetchEmptyTemplateForm, fetchNextForm, setSelectedChildFormValueId, selectedChildFormValueId, recursiveFormController} = props

    const {recursiveFormApi, recursiveFormIdList} = recursiveFormController
    const patManagerState = useAppSelector(state => state.patientManager)
    const curForm = patManagerState.curForm
    const { t } = useTranslation();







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

    const childFormValueLabelIdList = field.field_options?.find((option: IFieldOption) => 
        option.option === FieldOptionTypes.ChildFormValueLabel 
        && option.value 
        && option.value.active.length > 0
    )?.value?.active

    const [childFormValueMap, setChildFormValueMap] = useState<Map<string, IFieldValueTypes>>(new Map());


    useEffect(() => {
        if (!childFormValueLabelIdList) return;
        const nextchildFormValueMap: Map<string, string> = new Map()

        const loadChildForms = async () => {
            const childFormList: IForm[] = []
    
            // for each child fetch its form
            await Promise.all(
                (field.child_forms ?? []).map(async (curChild: IForm) => {
                    if (!curChild.form_value_id) return
                    const fetchedForm = await fetchNextForm(curChild.form_value_id, false)
                    if (fetchedForm) childFormList.push(fetchedForm)
                })
            )

            // for each fetched form extract all labels according to the order in chidlFormLabelIdList and add the concatenated labels to the map
            childFormList.forEach((curChild: IForm) => {
                let labelExtract: string[] = []

                const selectedLabelFieldIds = new Set(childFormValueLabelIdList);

                [...(curChild.form_fields ?? [])]
                    .sort((a, b) => (a.field_order ?? 0) - (b.field_order ?? 0))
                    .forEach((curChildField: IFormField) => {
                        if (
                            selectedLabelFieldIds.has(curChildField.field_id) &&
                            curChildField.field_value
                        ) {
                            labelExtract.push(curChildField.field_value.toString());
                        }
                    });

                if (!curChild.form_value_id) return
                nextchildFormValueMap.set(curChild.form_value_id, labelExtract.join(' - '))
                
            })
            setChildFormValueMap(nextchildFormValueMap)
        }
        
        // execute function
        // this is needed to be able to use await Promise.all
        loadChildForms()
        
    }, [field.child_forms])


    const menuItemLabel = ({childForm, formValueId}: {formValueId: string | undefined, childForm: IForm}): ReactNode => {
        return formValueId && childFormValueMap.get(formValueId)
            ? childFormValueMap
                    .get(formValueId)
                    ?.toString()
            : field.field_label +
                " : " +
                childForm.created_at?.split(".")[0]
    }

    return (
		<>
			<TextField
				slotProps={slotPropsBuilder([
					slotPropsChoices.addSeleniumIdSelect(seleniumId),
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
					handleChange(event.target.value);
				}}
			>
				{[
					<MenuItem key={"none"} value={"No Selection"}>
						{t("builder.fieldTypes.form.emptyOption")}
					</MenuItem>,

					<MenuItem
						key={"add-new"}
						value={"add-new"}
						data-seleniumtestid={`${seleniumId}-Option-Add-New-Form`}
					>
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
					sortChildFormsByCreatedAt(field.child_forms).map(
						(childForm) => {
							const formValueId = childForm.form_value_id;

							return (
								<MenuItem
									key={formValueId}
									value={formValueId}
									data-seleniumtestid={`${seleniumId}-Option-Child-Form_${menuItemLabel({
                                        formValueId: formValueId, 
                                        childForm: childForm
                                        })}`}
									// data-child-form-value-id={formValueId}
								>
                                    {menuItemLabel({
                                        formValueId: formValueId, 
                                        childForm: childForm
                                        })}
									{/* {formValueId &&
									childFormValueMap.get(formValueId)
										? childFormValueMap
												.get(formValueId)
												?.toString()
										: field.field_label +
											" : " +
											childForm.created_at?.split(".")[0]} */}
								</MenuItem>
							);
						},
					) ?? [],
				]}
			</TextField>

			{selectedChildFormValueId &&
			selectedChildFormValueId !== "No Selection" &&
			recursiveFormApi.getFormById(selectedChildFormValueId) ? (
				<RecursiveFormView
					childFormValueId={selectedChildFormValueId}
                    recursiveFormController={recursiveFormController}
				/>
			) : null}
		</>
	);
}






// Sort array by creation date
const sortChildFormsByCreatedAt = (childForms: IForm[] | null | undefined): IForm[] => {
    return [...(childForms ?? [])].sort((b, a) => {
        return (
            new Date(a.created_at).getTime() -
            new Date(b.created_at).getTime()
        );
    });
};
