import { useTranslation } from 'react-i18next'
import { v4 as uuidv4 } from 'uuid'
import logger, { objectLogger } from "../../../../../../General/Logging/logger"
import { usePostChildFormValuesMutation } from '../../../../../../Redux/Api/PatientManager/PatientManagerApi'
import { addRecursiveForm, childFormsSelectors, clearRecursiveForms, removeRecursiveForm, setChildFormPersisted, setCurForm, updateRecursiveForm } from "../../../../../../Redux/Api/PatientManager/PatientManagerSlice"
import { IForm, IFormField } from "../../../../../../Redux/Entities/ProcessManagerEntities"
import { useAppDispatch, useAppSelector } from "../../../../../../Redux/ReduxStore"
import { fetchChildFormBuilder, fetchFormBuilder, IFetchFormBuilder } from "../../../../../Basics/FunctionalElements/TemplateLoader"
import { useModals } from '../../../../../Basics/RootLayout/Modals/ModalProvider'
import { validateForm } from '../../Utils/validateEntries'
import { UpdateFieldValueProps } from "../FlexibleTypeFields"


export type RecursiveFormApi = {
    fetchNextForm: (nextChildId: string, addFormToApi: boolean, setSelectedChildFormValueId: (formValueId: string | undefined) => void, field: IFormField) => Promise<IForm | undefined>
    fetchEmptyTemplateForm: (formId: string | undefined, parentFormValueId: string | null, setSelectedChildFormValueId: (formValueId: string | undefined) => void ) => Promise<void>
    refetchChildForm: (formId: string | null) => void
    addForm: (form: IForm, isPersisted?: boolean) => void
    removeFormById: ({formValueId, refetch}: {formValueId: string, refetch?: boolean}) => void
    getParentFieldByFormValueId: (formValueId: string) => IFormField | null
    getCurrentForm: () => IForm | null
	getCurrentRootForm: () => IForm | null
    getCurrentFormValueId: () => string | null
    getFormById: (childFormValueId: string) => IForm | null
    clearAllForms: () => void
    updateFieldValue: (props: UpdateFieldValueProps) => void
    persistField: (newField: IFormField, setIsPersisted: boolean) => void
    removeLastForm: () => void
    removeFormsFromIndex: (index: number) => void
    setChildFormPersistedById: ({formValueId, isPersisted}: {formValueId: string, isPersisted: boolean}) => void
    copyCurrentForm: () => IForm | null
    replaceCurrentChildForm: ({newForm}: { newForm: IForm}) => string | null
    setCurChildFormPersisted: (isPersisted: boolean) => void
    isChildPersistedById: (formValueId: string) => boolean
    isRootPersisted: () => boolean,
    saveChildForm: ({childFormValueId}: {childFormValueId: string}) => Promise<boolean>
}

export type RecursiveFormController = {
    recursiveFormSet: Record<string, IForm>,
    recursiveFormIdList: string[],
    recursiveFormApi: RecursiveFormApi,
}



export default function useRecursiveFormApi(): RecursiveFormController {
	////////////////////////////////////////////
	//////// Recursive form field logic ////////
	////////////////////////////////////////////

	const recursiveFormIdList = useAppSelector(childFormsSelectors.selectIds);
	const recursiveFormSet: Record<string, IForm> = useAppSelector(
		childFormsSelectors.selectEntities,
	);
	const curProcess = useAppSelector(
		(state) => state.patientManager.curProcess,
	);
	const curRootForm = useAppSelector((state) => state.patientManager.curForm);
    const patManagerState = useAppSelector(state => state.patientManager)
	const dispatch = useAppDispatch();
	const childForms = useAppSelector(childFormsSelectors.selectEntities);
    const {openAlert} = useModals()
    const curPatient = useAppSelector(state => state.patientManager.curPatient)
    const [postChildFormValues] = usePostChildFormValuesMutation()
    const {t} = useTranslation()
    


	/**
	 * Retruns the parent field based on the childs form value
	 * @param formValueId the form value id of the child form, which is used to find the parent form and field
	 * @returns the parent form field of the child form, or null if not found
	 *
	 */

	const getParentFieldByFormValueId = (
		formValueId: string,
	): IFormField | null => {
		const childForm = recursiveFormSet[formValueId];
		if (!childForm?.form_id) return null;

		const parentFormValueId = childForm.parent_form_value_id;
		let parentForm: IForm | null = null;

		// 1) Parent aus childForms (tiefer als 1. Ebene)
		if (parentFormValueId) {
			parentForm = recursiveFormSet[parentFormValueId] ?? null;
		}

		// 2) Fallback: aktuelle Root-Form
		if (
			!parentForm &&
			parentFormValueId &&
			curRootForm?.form_value_id === parentFormValueId
		) {
			parentForm = curRootForm;
		}

		// Optionaler Spezialfall:
		// Falls parent_form_value_id fehlt, versuche direkte Suche in Root-Forms
		if (!parentForm && curProcess?.forms?.length) {
			parentForm =
				curProcess.forms.find((f) =>
					f.form_fields?.some(
						(field) => field.child_form_id === childForm.form_id,
					),
				) ?? null;
		}

		if (!parentForm) return null;

		return (
			parentForm.form_fields?.find(
				(field) => field.child_form_id === childForm.form_id,
			) ?? null
		);
	};

	// helper to get the parent ID
	const getParentValueId = (childFormValueId: string) => {
		const childIndex = recursiveFormIdList.indexOf(childFormValueId);
		if (childIndex > 0) return recursiveFormIdList[childIndex - 1];
		else return null;
	};






	// function to fetch the next form in the recursion and add it to the recursive form list
	const fetchNextForm = async (
		nextChildId: string,
		addFormToApi: boolean,
        setSelectedChildFormValueId: (formValueId: string | undefined) => void,
        field: IFormField
	) => {
		const nextChild = field.child_forms?.find(
			(child) => child.form_value_id === nextChildId,
		);
		nextChild ??
			console.error(
				"Selected child form not found in field's child forms list",
			);

		// check if all necessary ids are available to fetch the next form, if not return
		if (
			!nextChild?.form_id ||
			!nextChild?.parent_form_value_id ||
			!nextChild?.form_value_id ||
			!curProcess?.process_value_id
		)
			return;

		// do the actual fetch for the next form and add it to the recursive form list if the fetch was successful
		let fetchedForm: IForm | undefined;
		await fetchChildFormBuilder(
			{
				pid: curProcess.process_value_id,
				fid: nextChild.form_id,
				pfvid: nextChild.parent_form_value_id,
				cfvid: nextChild.form_value_id,
				template: false,
				includeInactives: false,
			},
			dispatch,
		).then((result: IForm[] | undefined) => {
			if (result && result.length > 0) {
				fetchedForm = result[0];
				if (addFormToApi) {
					setSelectedChildFormValueId(nextChild?.form_value_id);
					recursiveFormApi.addForm(result[0]);
				}
			} else {
				logger({
					action: "FormRecursionField - fetchNextForm",
					message:
						"No form returned from fetchChildFormBuilder for the selected child form. IDs - pid: " +
						curProcess?.process_value_id +
						", fid: " +
						nextChild?.form_id +
						", pfvid: " +
						nextChild?.parent_form_value_id +
						", cfvid: " +
						nextChild?.form_value_id,
					element: "FormRecursionField",
					logLevel: "error",
				});
			}
		});

		return fetchedForm ?? undefined;
	};









	const fetchEmptyTemplateForm = async (
		formId: string | undefined,
		parentFormValueId: string | null,
		setSelectedChildFormValueId: (formValueId: string | undefined) => void,
	) => {
		if (!formId) return;

		const fetchParams: IFetchFormBuilder = {
			template: true,
			pid: curProcess?.process_value_id ?? "",
			fid: formId,
			includeInactives: false,
		};

		await fetchFormBuilder(fetchParams, dispatch).then((result) => {
			if (result && parentFormValueId) {
				let newForm: IForm = structuredClone(result);
				newForm.form_value_id = uuidv4();
				newForm.parent_form_value_id = parentFormValueId;

				// add the new form but set it as not persisted since it is a new unsaved form
				recursiveFormApi.addForm(newForm, false);
				setSelectedChildFormValueId(newForm.form_value_id);
			} else {
				logger({
					action: "FormRecursionField - fetchEmptyTemplateForm",
					message:
						"No form returned from fetchFormBuilder when fetching empty template form for new child form entry. ID: " +
						formId,
					element: "FormRecursionField",
					logLevel: "error",
				});
			}
		});
	};

	// refetch the child form by id, if no id is provided refetch the current child form
	const refetchChildForm = (childFormValueId: string | null) => {
		let curForm: IForm | null;
		if (childFormValueId) {
			curForm = recursiveFormSet[childFormValueId];
		} else {
			curForm = getCurrentForm();
		}

		if (recursiveFormIdList.length == 0 || !curForm) return;

		// check if all necessary ids are available to fetch the next form, if not return
		if (
			!curForm?.form_id ||
			!curForm?.parent_form_value_id ||
			!curForm?.form_value_id ||
			!curProcess?.process_value_id
		)
			return;

		fetchChildFormBuilder(
			{
				pid: curProcess.process_value_id,
				fid: curForm.form_id,
				pfvid: curForm.parent_form_value_id,
				cfvid: curForm.form_value_id,
				template: false,
				includeInactives: false,
			},
			dispatch,
		).then((result: IForm[] | undefined) => {
			if (result && result.length > 0) {
				updateChildForm({ updatedForm: result[0], isPersisted: true });
			}
		});
	};

	const refetchRootForm = () => {
		if (!curRootForm?.form_id || !curProcess?.process_value_id) return;

		fetchFormBuilder(
			{
				pid: curProcess.process_value_id,
				fid: curRootForm.form_id,
				template: false,
				includeInactives: false,
			},
			dispatch,
		).then((result: IForm | undefined) => {
			if (result) {
				dispatch(setCurForm({ form: result, newForm: true }));
			}
		});
	};

	const addForm = (form: IForm, isPersisted: boolean = true) => {
		dispatch(addRecursiveForm({ form, isPersisted }));
	};

	//// Remove forms

	const removeFormsFromIndex = (index: number) => {
		const formIdsToRemove = recursiveFormIdList.slice(index);
		const firstFormIdToRemove = formIdsToRemove[0];
		if (!firstFormIdToRemove) return;

		// remove all forms from the index onwards
		formIdsToRemove.forEach((formId) => {
			removeFormById({ formValueId: formId, refetch: false });
		});

		// get parent to refetch parent of the first removed form, which is the form before the index, to update the child forms of the parent form after the removal
		const parentFormValueId = getParentValueId(firstFormIdToRemove);
		if (parentFormValueId) refetchChildForm(parentFormValueId);
		else refetchRootForm();
	};

	const removeLastForm = () => {
		const lastFormId = recursiveFormIdList[recursiveFormIdList.length - 1];
		removeFormById({ formValueId: lastFormId, refetch: true });
	};

	const removeFormById = ({
		formValueId,
		refetch = true,
	}: {
		formValueId: string;
		refetch?: boolean;
	}) => {
		// refetch the last form
		if (refetch) {
			// get parent value id. If there is one update corresponding child form value
			// if ther is none update root form
			const parentValueId = getParentValueId(formValueId);
			if (parentValueId) {
				refetchChildForm(parentValueId);
			} else {
				refetchRootForm();
			}
		}

		dispatch(removeRecursiveForm(formValueId));
	};

	const clearAllForms = () => {
		dispatch(clearRecursiveForms());
	};

	// updates the current form in the recursive form list by matching the child_form_value_id of the updated form with the formId in the recursive form list, then replacing it with the updated form
	const updateChildForm = ({
		updatedForm,
		isPersisted,
	}: {
		updatedForm: IForm;
		isPersisted: boolean;
	}) => {
		dispatch(
			updateRecursiveForm({
				form: updatedForm,
				isPersisted: isPersisted,
			}),
		);
	};

	// this function returns the current form from the recursive form list by matching the child_form_value_id of the form with the formId in the recursive form list, if there is no match it returns null
	const getCurrentForm = (): IForm | null => {
		// const formValueId = recursiveFormIdList[recursiveFormIdList.length - 1]
		const formValueId = getCurrentFormValueId();
		return getFormById(formValueId);
	};

	const getCurrentRootForm =  (): IForm | null => {
		return curRootForm
	}

	const getFormById = (formValueId: string): IForm | null => {
		if (Boolean(recursiveFormSet[formValueId])) {
			return recursiveFormSet[formValueId];
		} else {
			return null;
		}
	};

	const replaceCurrentChildForm = ({
		newForm,
	}: {
		newForm: IForm;
	}): string | null => {
		const currentId = getCurrentFormValueId();
		if (!currentId) return null;

		const originalForm = recursiveFormSet[currentId];
		if (!originalForm) return null;

		const replacementForm: IForm = structuredClone(newForm);

		// check that form has value id
		if (
			!replacementForm.form_value_id ||
			!replacementForm.parent_form_value_id
		)
			return null;
		removeFormById({ formValueId: currentId, refetch: false });

		// Kopie als "nicht persistiert" einfügen
		addForm(replacementForm, false);

		return replacementForm.form_value_id;
	};

	const copyCurrentForm = () => {
		const curForm = getCurrentForm();
		if (!curForm || !curForm.form_value_id) return null;

		let copiedForm = structuredClone(curForm);
		copiedForm.form_value_id = uuidv4();

		// remove child form values
		copiedForm.form_fields = copiedForm.form_fields?.map(
			(field: IFormField) => {
				if (field.field_type === "form") {
					field.child_forms = [];
				}
				return field;
			},
		);

		return copiedForm;
	};




	const getCurrentFormValueId = () => {
		return recursiveFormIdList[recursiveFormIdList.length - 1];
	};

	const setCurChildFormPersisted = (isPersisted: boolean) => {
		const formValueId = recursiveFormIdList[recursiveFormIdList.length - 1];
		setChildFormPersistedById({ formValueId, isPersisted });
	};

	const setChildFormPersistedById = ({
		formValueId,
		isPersisted,
	}: {
		formValueId: string;
		isPersisted: boolean;
	}) => {
		dispatch(setChildFormPersisted({ formValueId, isPersisted }));
	};

	const isChildPersistedById = (formValueId: string): boolean => {
		return childForms[formValueId]?.isPersisted ?? false;
	};

    const isRootPersisted = (): boolean => {
        return patManagerState.isFormPersisted
    }

	// this function updates the field value and persists the change by updateing the current child form in the recursive form list
	const updateFieldValue = (props: UpdateFieldValueProps) => {
		const { field, newValue } = props;
		const formValueId = recursiveFormApi.getCurrentForm()?.form_value_id;

		if (!formValueId) {
			logger({
				logLevel: "error",
				message: "Form value ID is required to update field value in recursive form.",
				element: "RecursiveFormApi - updateFieldValue",
				action: "updateFieldValue",
			});
			return;
		}

        let newField = { ...field };

        if (newValue === "" || newValue === null || newValue === undefined) {
			newField.field_value = null;
		} else if (field.field_regex_restriction) {
			const isValidInput = field.field_regex_restriction.test(
				newValue.toString(),
			);
			if (!isValidInput) return;
			newField.field_value = newValue;
		} else {
			newField.field_value = newValue;
		}

		let newForm = structuredClone(recursiveFormSet[formValueId]);
		if (newForm) {
			newForm.form_fields = newForm.form_fields?.map((f) =>
				f.field_id === newField.field_id ? newField : f,
			);
			updateChildForm({ updatedForm: newForm, isPersisted: false });
		}
	};

	/**
	 * Updates a specific field within the current form and marks the form as unpersisted.
	 * @param newField The updated field with new values.
	 * @param formValueId The ID of the form containing the field. Defaults to the current form.
	 */
	const persistField = (newField: IFormField, setIsPersisted: boolean) => {
		const formValueId = getCurrentFormValueId();
		if (!formValueId) return;

		const currentForm = recursiveFormSet[formValueId];
		if (!currentForm) return;

		const newForm = {
			...currentForm,
			form_fields: currentForm.form_fields?.map((field) =>
				field.field_id === newField.field_id ? newField : field,
			),
		};

		if (setIsPersisted) {
			updateChildForm({ updatedForm: newForm, isPersisted: false });
		} else {
			updateChildForm({ updatedForm: newForm, isPersisted: true });
		}
	};




    const saveChildForm = async ({childFormValueId}: {childFormValueId: string}): Promise<boolean> => {
		const currentForm = recursiveFormApi.getFormById(childFormValueId);
		if (
			!curProcess ||
			!curPatient ||
			!curProcess.process_id ||
			!currentForm
		)
			return false;

		// validate if all field meet all requirements
		// if not give feedback
		const formValidationResult = validateForm(currentForm);
		const userMessage = () => {
			const bulletPoints = [...formValidationResult.errorSet]
				.map((error) => `• ${error}`)
				.join("\n");
			return (
				t("errors.validationErrors.userMessage") + "\n\n" + bulletPoints
			);
		};
		if (!formValidationResult.isValid) {
			openAlert({
				alertType: "error",
				modalHeader: t("errors.validationErrors.modalHeader"),
				userMessage: userMessage(),
			});
			return false;
		}

		const postArgs: Parameters<typeof postChildFormValues>[0] = {
			isNew: false,
			processValueId: curProcess.process_value_id ?? null,
			patientId: curPatient.id,
			processId: curProcess.process_id,
			childForm: currentForm,
		};

		try {
			await postChildFormValues(postArgs)
				.unwrap()
				.then(() => {
					// after saving the current form, set cur child form as persisted in the redux state

					// Remove field_extensions from all fields and set it in currentForm
					let curFormCopy = structuredClone(currentForm);
					curFormCopy.form_fields?.forEach((field) => {
						if (field.field_extensions) {
							delete field.field_extensions;
						}
					});
					recursiveFormApi.replaceCurrentChildForm({
						newForm: curFormCopy,
					});
					recursiveFormApi.setCurChildFormPersisted(true);
				});
			return true;
		} catch (error) {
			objectLogger({
				logLevel: "error",
				element: "RecursiveFormView - handleSave",
				action: "Saving child form values failed",
				logObject: postArgs,
				message: "An error occurred while saving child form values",
			});
			return false;
		}
	};




	// this api is a collection of fucntions needed to manage the recursive form state and actions, such as:
	// - adding a form to the recursive form list
	// - removing a form from the recursive form list
	// - getting the current form from the recursive form list
	// - clearing the entire recursive form list
	const recursiveFormApi: RecursiveFormApi = {
        addForm,
		removeFormById,
		removeLastForm,
		removeFormsFromIndex,
		getFormById,
		getCurrentForm,
		getCurrentRootForm,
		getCurrentFormValueId,
		getParentFieldByFormValueId,
		clearAllForms,
		updateFieldValue,
		persistField,
		setChildFormPersistedById,
		setCurChildFormPersisted,
		replaceCurrentChildForm,
		copyCurrentForm,
		isChildPersistedById,
        isRootPersisted,
        fetchEmptyTemplateForm,
        fetchNextForm,
		refetchChildForm,
        saveChildForm,
	};

	return {
		recursiveFormSet,
		recursiveFormIdList,
		recursiveFormApi,
	};
}

