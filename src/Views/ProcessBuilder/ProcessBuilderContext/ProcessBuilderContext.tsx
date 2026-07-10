import { createContext, useContext, useState } from "react";
import logger from "../../../General/Logging/logger";
import {
	createNewFieldOption,
	createNewForm,
	FieldOptionTypes,
	IFieldOption,
	IForm,
	IFormField,
	IProcess,
} from "../../../Redux/Entities/ProcessManagerEntities";
import { initProcess } from "../ProcessBuilderMainView";
import {
	attachChildFormToField,
	findFormById,
	removeFormById,
	replaceFormById
} from "./ProcessBuilderUtils";

//////////////////////////////////////////////////////////////
//////// Context and provider for the process builder ////////
//////////////////////////////////////////////////////////////

export type FormLocation =
	| { kind: "root"; formId: string }
	| {
		kind: "child";
		formId: string;
		parentFieldId: string;
		parentFormId: string;
	  };

export type NavigationEntry = {
	location: FormLocation;
};



type ProcessBuilderContextValue = {
	processTemplate: IProcess;
	setNewProcessTemplate: (processTemplate: IProcess) => void;
	setProcessTemplate: (processTemplate: IProcess) => void;

	// form level management
	curFormTemplate: IForm | null;
	currentFormLocation: FormLocation | null;
	navigationStack: NavigationEntry[];

	openChildForm: ({parentFormId, parentFieldId}: {parentFormId: string, parentFieldId: string}) => void;
	closeCurrentForm: () => void;
	setFormNavigationPath: (path: FormLocation[]) => void;
	persistForm: ({updatedForm, setAsCurrentForm}: {updatedForm: IForm, setAsCurrentForm: boolean}) => Promise<void>;

	setCurFormTemplate: (form: IForm | null) => void;
	removeForm: (formToRemove: IForm) => void;
	changeRootForm: (nextForm: IForm) => void;

	// field level functions
	findParentToField: (fieldId: string) => IFormField | null;
	setFieldOptionValue: ({fieldId, option, value, isActive, hasSingleOptionValue}: {fieldId: string, option: FieldOptionTypes, value: string, isActive: boolean, hasSingleOptionValue: boolean}) => void;
	setFieldOptionActiveStatus: ({fieldId, option, activeStatus}: {fieldId: string, option: FieldOptionTypes, activeStatus: boolean}) => void;
	moveFieldToForm: (destFormId: string, origFormId: string, curField: IFormField,) => void;
	persistField: (newField: IFormField) => void;
	removeField: (fieldToRemove: IFormField) => void;

	// preview state management
	isPreview: boolean;
	setIsPreview: (isPreview: boolean) => void;
};

const ProcessBuilderContext =
	createContext<ProcessBuilderContextValue | null>(null);



////////////////////////////////////////////////////////////////
//////// Implementation of the provider functionalities ////////
////////////////////////////////////////////////////////////////

interface ProcessBuilderProviderProps {
	children: React.ReactNode;
	initialProcess?: IProcess;
}

export function ProcessBuilderProvider({
	children,
	initialProcess,
}: ProcessBuilderProviderProps) {


	initialProcess = initialProcess ?? initProcess();

	// curFormTemplate is the currently edited working copy.
	// processTemplate is the persisted tree source of truth.
	// currentFormLocation points to where curFormTemplate belongs in the tree.
	// navigationStack stores only previous navigation contexts.


	//// states for the process builder
	const [isPreview, setIsPreview] = useState<boolean>(false);
	const [navigationStack, setNavigationStack] = useState<NavigationEntry[]>([]);
	const [processTemplate, _setProcessTemplate] = useState<IProcess>(initialProcess);

	const [curFormTemplate, _setCurFormTemplate] = useState<IForm | null>(initialProcess.forms?.[0] ?? null);

	const [currentFormLocation, setCurrentFormLocation] = useState<FormLocation | null>(
			initialProcess.forms?.[0]
				? { kind: "root", formId: initialProcess.forms[0].form_id }
				: null,
		);

	const getProcessWithCurrentForm = (): IProcess => {
		return curFormTemplate != null
			? replaceFormById({
					process: processTemplate,
					formToReplace: curFormTemplate,
				})
			: processTemplate;
	};

	const normalizeNavigationPath = (process: IProcess, path: FormLocation[]): FormLocation[] => {
		const normalizedPath: FormLocation[] = [];

		for (const location of path) {
			if (location.kind === "root") {
				const rootForm = process.forms?.find((form) => form.form_id === location.formId);
				if (!rootForm) break;

				normalizedPath.push(location);
				continue;
			}

			const parentForm = findFormById(process, location.parentFormId);
			const parentField = parentForm?.form_fields?.find(
				(field) => field.field_id === location.parentFieldId,
			);
			const childForm =
				parentField?.child_forms?.find((form) => form.form_id === location.formId) ??
				parentField?.child_forms?.[0] ??
				findFormById(process, location.formId);

			if (!parentForm || !parentField || !childForm) break;

			normalizedPath.push({
				...location,
				formId: childForm.form_id,
			});
		}

		return normalizedPath;
	};


	/////////////////////////////////////////
	//////// process level functions ////////
	/////////////////////////////////////////

	// if a new process template is set, all form level states get reset to the default values based on the new process template
	const setNewProcessTemplate = (newProcessTemplate: IProcess) => {
		_setCurFormTemplate(newProcessTemplate.forms?.[0] ?? null);
		setNavigationStack([]);
		setCurrentFormLocation(
			newProcessTemplate.forms?.[0]
				? { kind: "root", formId: newProcessTemplate.forms[0].form_id }
				: null,
		);
		_setProcessTemplate(newProcessTemplate);
	}

	// updating the current proceess template without resetting the form level states, used for example when only a field gets updated and we want to keep the current form in place
	const setProcessTemplate = (process: IProcess) => {
		_setProcessTemplate(process);
	}





	//////////////////////////////////////
	//////// form level functions ////////
	//////////////////////////////////////

	// this funciton updates any form in the template
	const setCurFormTemplate = (updatedForm: IForm | null) => {
		
		if (updatedForm === null) {
			_setCurFormTemplate(null)
		} else {
			_setProcessTemplate((prev) =>
				replaceFormById({
					process: prev,
					formToReplace: updatedForm,
				}),
			);
			_setCurFormTemplate(updatedForm);
		}

	}


	// This function persists a form depending on its id
	// if curForm is chosen it will set it as current form

	const persistForm = async ({updatedForm, setAsCurrentForm}: {updatedForm: IForm, setAsCurrentForm: boolean}) => {
		_setProcessTemplate((prev) => 
			replaceFormById({
				process: prev,
				formToReplace: updatedForm
			})
		)

		if (setAsCurrentForm) {
			_setCurFormTemplate(updatedForm)
		}
	}


	const setFormNavigationPath = (path: FormLocation[]) => {
		const nextProcess = getProcessWithCurrentForm();
		const normalizedPath = normalizeNavigationPath(nextProcess, path);
		const nextLocation = normalizedPath[normalizedPath.length - 1] ?? null;
		const nextForm = nextLocation
			? findFormById(nextProcess, nextLocation.formId)
			: null;

		_setProcessTemplate(nextProcess);
		setNavigationStack(
			normalizedPath
				.slice(0, -1)
				.map((location) => ({ location })),
		);
		setCurrentFormLocation(nextLocation);
		_setCurFormTemplate(nextForm);
	};


	const openChildForm = ({
		parentFormId,
		parentFieldId,
	}: {
		parentFormId: string;
		parentFieldId: string;
	}) => {

		

		// 1) aktuellen Prozessbaum auf Basis der offenen Arbeitskopie synchronisieren
		const persistedProcess = getProcessWithCurrentForm();

		// 2) Parent-Form frisch aus dem synchronisierten Baum holen
		const parentForm = findFormById(persistedProcess, parentFormId);
		if (!parentForm) return;

		// 3) Parent-Feld in dieser Form suchen
		const parentField = (parentForm.form_fields ?? []).find(
			(field) => field.field_id === parentFieldId,
		);
		if (!parentField) return;

		// 4) Ziel-Form bestimmen
		let nextProcess = persistedProcess;
		let targetChildForm: IForm;

		if (parentField.child_forms && parentField.child_forms.length > 0) {
			// vorhandene Child-Form wieder öffnen
			targetChildForm = parentField.child_forms[0];
		} else {
			// neue Child-Form erzeugen und sofort im Baum verankern
			const newChildForm = createNewForm(parentField.field_label + "_child_form", parentField.field_label + "_child_form");


			nextProcess = attachChildFormToField({
				process: persistedProcess,
				parentFormId,
				parentFieldId,
				childForm: newChildForm,
			});

			targetChildForm = newChildForm;
		}

		// 5) neuen Stack berechnen
		const nextStack = currentFormLocation
			? [...navigationStack, { location: currentFormLocation }]
			: navigationStack;

		// 6) jetzt erst State committen
		_setProcessTemplate(nextProcess);
		setNavigationStack(nextStack);
		_setCurFormTemplate(targetChildForm);
		setCurrentFormLocation({
			kind: "child",
			formId: targetChildForm.form_id,
			parentFormId,
			parentFieldId,
		});
	};





	// this function handles the logic for closing the current form and going back to the previous form in the navigation stack
	const closeCurrentForm = () => {
		if (curFormTemplate) {
			_setProcessTemplate((prev) =>
				replaceFormById({
					process: prev,
					formToReplace: curFormTemplate,
				}),
			);
		}

		setNavigationStack((prev) => {
			if (prev.length === 0) {
				_setCurFormTemplate(null);
				setCurrentFormLocation(null);
				return prev;
			}

			const nextStack = [...prev];
			const previousEntry = nextStack.pop()!;

			const previousForm = findFormById(
				curFormTemplate
					? replaceFormById({
							process: processTemplate,
							formToReplace: curFormTemplate,
						})
					: processTemplate,
				previousEntry.location.formId,
			);

			_setCurFormTemplate(previousForm);
			setCurrentFormLocation(previousEntry.location);

			return nextStack;
		});
	};


	// this function handles the logic for removing a form from the process template
	const removeForm = (formToRemove: IForm) => {
		let processTemplateCopy = structuredClone(processTemplate);
		processTemplateCopy = removeFormById({
			process: processTemplateCopy,
			formId: formToRemove.form_id,
		});
		_setProcessTemplate(processTemplateCopy);
	};

	//// This function handles the logic for changing the current form
	//// first it persists the current form in the process template
	//// it then changes the current form to the new form
	const changeRootForm = (nextForm: IForm) => {
		const nextProcess = getProcessWithCurrentForm();
		const nextRootForm =
			nextProcess.forms.find((form) => form.form_id === nextForm.form_id) ??
			nextForm;

		_setProcessTemplate(nextProcess);
		_setCurFormTemplate(nextRootForm);
		setNavigationStack([]);
		setCurrentFormLocation({
			kind: "root",
			formId: nextRootForm.form_id,
		});
	};




	/////////////////////
	//// field level ////
	/////////////////////


	const getFieldById = (fieldId: string) : IFormField => {
		const stack: IForm[] = [...(processTemplate.forms ?? [])];

		while (stack.length > 0) {
			const currentForm = stack.pop()!;

			for (const field of currentForm.form_fields ?? []) {
				if (field.field_id === fieldId) return field;

				for (const childForm of field.child_forms ?? []) {
					stack.push(childForm);
				}
			}
		}

		logger({
			element: "ProcessBuilderContext.getFieldById",
			message: "Could not find field with id: " + fieldId,
		});
		throw new Error("Field not found");
	}





	// this function sets the active status of a field option for a given field, it is used for activating and deactivating options
	const setFieldOptionActiveStatus = ({fieldId, option, activeStatus}: {fieldId: string, option: FieldOptionTypes, activeStatus: boolean}) => {
		const curField = structuredClone(getFieldById(fieldId))
		const existingOptions = curField.field_options ?? []

		const optionExists = existingOptions.some((curOption: IFieldOption) => curOption.option === option)

		curField.field_options = optionExists
			? existingOptions.map((curOption: IFieldOption) => 
				curOption.option === option
					? { ...curOption, active: activeStatus}
					: curOption
			) : [...existingOptions, createNewFieldOption(option)]
		persistField(curField)
	}



	// this function adds or updates a field option with value for a given field, it is used for example for setting the value of the single form option
	const setFieldOptionValue = ({fieldId, option, value, isActive, hasSingleOptionValue}: {fieldId: string, option: FieldOptionTypes, value: string, isActive: boolean, hasSingleOptionValue: boolean}) =>  {

		const curField = structuredClone(getFieldById(fieldId))
		const existingOptions = curField.field_options ?? []
		const optionExists = existingOptions.some((curOption: IFieldOption) => curOption.option === option)


		const updateOptionValue = (curOption: IFieldOption): IFieldOption => {
			const active = new Set(curOption.value?.active ?? []);
			const inactive = new Set(curOption.value?.inactive ?? []);
			if (isActive) {
				// Move all currently active values to inactive, then set only the new value as active
				if (hasSingleOptionValue) {
					for (const v of active) {
						inactive.add(v);
					}
					active.clear();
				}
				active.add(value);
				inactive.delete(value);
			} else {
				inactive.add(value);
				active.delete(value);
			}
			return {
				...curOption,
				value: { active: Array.from(active), inactive: Array.from(inactive) },
			};
		};


		curField.field_options = optionExists
			? existingOptions.map((curOption: IFieldOption) =>
				curOption.option === option
					? updateOptionValue(curOption)
					: curOption
			)
			: [...existingOptions, updateOptionValue(createNewFieldOption(option))];
		persistField(curField);
	}




	// this function finds the parent field to a given field id by traversing the process template tree, it returns null if no parent field is found, which means the field is directly on the root form level
	const findParentToField = (fieldId: string): IFormField | null => {
		if (!curFormTemplate) return null;

		const stack: { form: IForm; parentField: IFormField }[] = [];

		for (const field of curFormTemplate.form_fields ?? []) {
			if (field.field_id === fieldId) {
				if (currentFormLocation?.kind !== "child") return null;

				const parentForm = findFormById(processTemplate, currentFormLocation.parentFormId);
				return (
					(parentForm?.form_fields ?? []).find(
						(parentField) => parentField.field_id === currentFormLocation.parentFieldId,
					) ?? null
				);
			}

			for (const childForm of field.child_forms ?? []) {
				stack.push({ form: childForm, parentField: field });
			}
		}

		while (stack.length > 0) {
			const { form, parentField } = stack.pop()!;

			for (const field of form.form_fields ?? []) {
				if (field.field_id === fieldId) return parentField;

				for (const childForm of field.child_forms ?? []) {
					stack.push({ form: childForm, parentField: field });
				}
			}
		}

		return null;
	}


	const findFormToField = (fieldId: string): IForm | null => {
		const stack: IForm[] = [...(processTemplate.forms ?? [])];

		while (stack.length > 0) {
			const currentForm = stack.pop()!;

			for (const field of currentForm.form_fields ?? []) {
				if (field.field_id === fieldId) return currentForm;

				for (const childForm of field.child_forms ?? []) {
					stack.push(childForm);
				}
			}
		}
		return null;
	}


	// function for persisting a field in the current form
	const persistField = (newField: IFormField) => {
		// persist field in form 
		let fetchedFormCopy = structuredClone(findFormToField(newField.field_id))
		
		if (!fetchedFormCopy) return;

		fetchedFormCopy.form_fields = fetchedFormCopy.form_fields?.map((field) =>
			field.field_id === newField.field_id ? newField : field,
		);

		// persist form in process
		_setProcessTemplate((prev) =>
			replaceFormById({
				process: prev,
				formToReplace: fetchedFormCopy,
			})
		);

		if (curFormTemplate?.form_id === fetchedFormCopy.form_id) {
			_setCurFormTemplate(fetchedFormCopy)
		}



	};


	/// function for moving fields between forms
	const moveFieldToForm = (
		destFormId: string,
		origFormId: string,
		curField: IFormField,
	) => {
		_setProcessTemplate((prev: IProcess) => {
			const next = structuredClone(prev);

			// find forms in process template
			let origForm = findFormById(next, origFormId);
			let destForm = findFormById(next, destFormId);
			if (!origForm || !destForm) return prev;

			// remove field from original form
			origForm.form_fields = origForm.form_fields?.filter(
				(field) => field.field_id !== curField.field_id,
			);
			// add field to destination form
			destForm.form_fields?.push(curField);

			// 
			if (curFormTemplate?.form_id === destFormId) {
				_setCurFormTemplate(destForm);
			} else if (curFormTemplate?.form_id === origFormId) {
				_setCurFormTemplate(origForm);
			}
			return next;
		});
	};


	// function for removing a field from the current form
	// it needs to be discriminated between fields with an active flag (already existing in DB)
	// and fields with active = null -> those are newly added and can be thrown away savely
	const removeField = (fieldToRemove: IFormField) => {
		if (!curFormTemplate) return;
		let curFormCopy = structuredClone(curFormTemplate);

		logger({
			element: "ProcessBuilderMainView.removeField",
			message:
				"Removing field: " +
				fieldToRemove.field_label +
				" from form: " +
				curFormTemplate.form_name,
		});

		if (fieldToRemove.active === null) {
			curFormCopy.form_fields = curFormCopy.form_fields?.filter(
				(f) => f.field_id !== fieldToRemove.field_id,
			);
		} else {
			curFormCopy.form_fields?.forEach((field) => {
				if (field.field_id === fieldToRemove.field_id) {
					field.active = false;
				}
			});
		}
		setCurFormTemplate(curFormCopy);
	};




	// the concrete component used for providing the context values to the children components
	const value: ProcessBuilderContextValue = {
		processTemplate,
		setNewProcessTemplate,
		setProcessTemplate,

		curFormTemplate,
		currentFormLocation,
		navigationStack,

		openChildForm,
		closeCurrentForm,
		setFormNavigationPath,
		setCurFormTemplate,
		persistForm,

		removeForm,
		changeRootForm,
		
		// field level functions
		findParentToField,
		setFieldOptionValue,
		setFieldOptionActiveStatus,
		moveFieldToForm,
		persistField,
		removeField,

		// preview state management
		isPreview,
		setIsPreview,


	}
	return (
		<ProcessBuilderContext.Provider value={value}>
		{children}
		</ProcessBuilderContext.Provider>
	)
}


export function useProcessBuilderContext() {
  const ctx = useContext(ProcessBuilderContext)

  if (!ctx) {
    throw new Error("useProcessBuilderContext must be used inside ProcessBuilderProvider")
  }

  return ctx
}
