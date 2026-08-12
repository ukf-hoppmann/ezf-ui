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

/** Identifies the form currently being edited and, for child forms, its parent field. */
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


type FieldOptionActiveStatusUpdate = {
    option: FieldOptionTypes
    activeStatus: boolean
}



type ProcessBuilderContextValue = {
	processTemplate: IProcess;
	/** Replaces the whole process and resets form navigation to the first root form. */
	setNewProcessTemplate: (processTemplate: IProcess) => void;
	/** Replaces the persisted process tree without changing the current form view. */
	setProcessTemplate: (processTemplate: IProcess) => void;

	/** Editable working copy of the currently open form. */
	curFormTemplate: IForm | null;
	/** Location where the current form belongs in the process tree. */
	currentFormLocation: FormLocation | null;
	/** Previous form locations used when closing nested child forms. */
	navigationStack: NavigationEntry[];

	/** Opens an existing child form for a field, or creates and attaches one before navigating to it. */
	openChildForm: ({parentFormId, parentFieldId}: {parentFormId: string, parentFieldId: string}) => void;
	/** Persists the current working form and navigates back to the previous form location. */
	closeCurrentForm: () => void;
	/** Restores a persisted navigation path after validating it against the current process tree. */
	setFormNavigationPath: (path: FormLocation[]) => void;
	/** Persists a form into the process tree and optionally makes it the current working form. */
	persistForm: ({updatedForm, setAsCurrentForm}: {updatedForm: IForm, setAsCurrentForm: boolean}) => Promise<void>;

	setCurFormTemplate: (form: IForm | null) => void;
	removeForm: (formToRemove: IForm) => void;
	changeRootForm: (nextForm: IForm) => void;

	/** Returns the field that owns the current child form, or null for root-level fields. */
	findParentToField: (fieldId: string) => IFormField | null;
	/** Adds or updates an option value while keeping active and inactive values mutually exclusive. */
	setFieldOptionValue: ({fieldId, option, value, isActive, hasSingleOptionValue}: {fieldId: string, option: FieldOptionTypes, value: string, isActive: boolean, hasSingleOptionValue: boolean}) => void;
	/** Activates or deactivates an option, creating it when the field does not have it yet. */
	setFieldOptionActiveStatus: ({fieldId, optionUpdates}: {fieldId: string, optionUpdates: FieldOptionActiveStatusUpdate[]}) => void
	hasFieldOption: ({fieldId, fieldOption}: {fieldId: string, fieldOption: FieldOptionTypes}) => boolean,
	moveFieldToForm: (destFormId: string, origFormId: string, curField: IFormField,) => void;
	persistField: (newField: IFormField) => void;
	removeField: (fieldToRemove: IFormField) => void;

	// preview state management
	isPreview: boolean;
	setIsPreview: (isPreview: boolean) => void;
};

const ProcessBuilderContext =
	createContext<ProcessBuilderContextValue | null>(null);


interface ProcessBuilderProviderProps {
	children: React.ReactNode;
	initialProcess?: IProcess;
}

export function ProcessBuilderProvider({
	children,
	initialProcess,
}: ProcessBuilderProviderProps) {


	initialProcess = initialProcess ?? initProcess();

	// Keep a persisted process tree and a current editable form copy.
	// Navigation state records where that copy belongs before it is written back.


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


	// Reset form navigation when replacing the full process template.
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

	// Update the process tree while preserving the current form navigation state.
	// But if form is removed or deactivated set curFormTemplate to first form or null
	const setProcessTemplate = (process: IProcess) => {
		_setProcessTemplate(process);

		if (!curFormTemplate) return;

		const updatedCurrentForm = findFormById(
			process,
			curFormTemplate.form_id
		);

		if (updatedCurrentForm && (
			updatedCurrentForm.active === true ||
			updatedCurrentForm.active === null
		)) {
			_setCurFormTemplate(updatedCurrentForm);
			return;
		}

		const firstActiveForm = process.forms.find(
			form => form.active === true
		);

		_setCurFormTemplate(firstActiveForm ?? null);

	}





	// Update the current working form and keep the persisted tree in sync.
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

		

		// Synchronize the open working copy before deriving the child-form target.
		const persistedProcess = getProcessWithCurrentForm();

		const parentForm = findFormById(persistedProcess, parentFormId);
		if (!parentForm) return;

		const parentField = (parentForm.form_fields ?? []).find(
			(field) => field.field_id === parentFieldId,
		);
		if (!parentField) return;

		let nextProcess = persistedProcess;
		let targetChildForm: IForm;

		if (parentField.child_forms && parentField.child_forms.length > 0) {
			targetChildForm = parentField.child_forms[0];
		} else {
			// New child forms must be attached before navigation so later persistence can find them.
			const newChildForm = createNewForm(parentField.field_label + "_child_form", parentField.field_label + "_child_form");


			nextProcess = attachChildFormToField({
				process: persistedProcess,
				parentFormId,
				parentFieldId,
				childForm: newChildForm,
			});

			targetChildForm = newChildForm;
		}

		const nextStack = currentFormLocation
			? [...navigationStack, { location: currentFormLocation }]
			: navigationStack;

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





	// Persist the current working copy before returning to the previous navigation entry.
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


	const removeForm = (formToRemove: IForm) => {
		let processTemplateCopy = structuredClone(processTemplate);
		processTemplateCopy = removeFormById({
			process: processTemplateCopy,
			formId: formToRemove.form_id,
		});
		_setProcessTemplate(processTemplateCopy);
	};

	// Persist the current working copy before switching between root forms.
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




	const setFieldOptionActiveStatus = ({fieldId,optionUpdates,}: {fieldId: string, optionUpdates: FieldOptionActiveStatusUpdate[]}) => {
		const curField = structuredClone(getFieldById(fieldId));

		curField.field_options = optionUpdates.reduce(
			(fieldOptions, { option, activeStatus }) => {
				const optionExists = fieldOptions.some(
					(fieldOption) => fieldOption.option === option,
				);

				if (optionExists) {
					return fieldOptions.map((fieldOption) =>
						fieldOption.option === option
							? {
									...fieldOption,
									active: activeStatus,
								}
							: fieldOption,
					);
				}

				return [
					...fieldOptions,
					{
						...createNewFieldOption(option),
						active: activeStatus,
					},
				];
			},
			curField.field_options ?? [],
		);

		persistField(curField);
	};

	// const setFieldOptionActiveStatus = async ({fieldId, option, activeStatus}: {fieldId: string, option: FieldOptionTypes, activeStatus: boolean}) => {
	// 	const curField = structuredClone(getFieldById(fieldId))
	// 	const existingOptions = curField.field_options ?? []

	// 	const optionExists = existingOptions.some((curOption: IFieldOption) => curOption.option === option)

	// 	curField.field_options = optionExists
	// 		? existingOptions.map((curOption: IFieldOption) => 
	// 			curOption.option === option
	// 				? { ...curOption, active: activeStatus}
	// 				: curOption
	// 		) : [...existingOptions, createNewFieldOption(option)]
	// 	persistField(curField)
	// }

	const hasFieldOption =  ({fieldId, fieldOption}: {fieldId: string, fieldOption: FieldOptionTypes}): boolean =>  {
		const curField = structuredClone(getFieldById(fieldId))
		return curField.field_options?.some((option: IFieldOption) => option.option === fieldOption && option.active === true) ?? false
	}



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


	const persistField = (newField: IFormField) => {
		let fetchedFormCopy = structuredClone(findFormToField(newField.field_id))
		
		if (!fetchedFormCopy) return;

		fetchedFormCopy.form_fields = fetchedFormCopy.form_fields?.map((field) =>
			field.field_id === newField.field_id ? newField : field,
		);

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


	const moveFieldToForm = (
		destFormId: string,
		origFormId: string,
		curField: IFormField,
	) => {
		_setProcessTemplate((prev: IProcess) => {
			const next = structuredClone(prev);

			let origForm = findFormById(next, origFormId);
			let destForm = findFormById(next, destFormId);
			if (!origForm || !destForm) return prev;

			origForm.form_fields = origForm.form_fields?.filter(
				(field) => field.field_id !== curField.field_id,
			);
			destForm.form_fields?.push(curField);

			if (curFormTemplate?.form_id === destFormId) {
				_setCurFormTemplate(destForm);
			} else if (curFormTemplate?.form_id === origFormId) {
				_setCurFormTemplate(origForm);
			}
			return next;
		});
	};


	// Persisted fields are deactivated; unsaved fields can be removed from the form copy.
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
		hasFieldOption,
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
