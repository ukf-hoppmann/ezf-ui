import { createContext, useContext, useMemo, useState } from "react";
import {
	createNewForm,
	IForm,
	IFormField,
	IProcess,
} from "../../Redux/Entities/ProcessManagerEntities";
import { initProcess } from "./ProcessBuilderMainView";
import {
	attachChildFormToField,
	findFormById,
	removeFormById,
	replaceFormById
} from "./ProcessBuilderUtils";
import logger from "../../General/Logging/logger";

//////////////////////////////////////////////////////////////
//////// Context and provider for the process builder ////////
//////////////////////////////////////////////////////////////

type FormLocation =
	| { kind: "root"; formId: string }
	| {
			kind: "child";
			formId: string;
			parentFieldId: string;
			parentFormId: string;
	  };

type NavigationEntry = {
	location: FormLocation;
};





type ProcessBuilderContextValue = {
	processTemplate: IProcess;
	setProcessTemplate: React.Dispatch<React.SetStateAction<IProcess>>;


	// form level management
	curFormTemplate: IForm | null;
	currentFormLocation: FormLocation | null;
	navigationStack: NavigationEntry[];

	openRootForm: (formId: string) => void;
	openChildForm: (parentFormId: string, parentFieldId: string) => void;
	closeCurrentForm: () => void;
	persistCurrentForm: () => void;

	updateCurrentForm: (updater: (form: IForm) => IForm) => void;
	setCurFormTemplate: (form: IForm | null) => void;

	removeForm: (formToRemove: IForm) => void;
	changeForm: (nextForm: IForm) => void;
	updateFormInTemplate: (updatedForm: IForm) => void;

	// field level functions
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

	//// states for the process builder
	const [isPreview, setIsPreview] = useState<boolean>(false);
	const [navigationStack, setNavigationStack] = useState<NavigationEntry[]>(
		[],
	);
	const [processTemplate, setProcessTemplate] =
		useState<IProcess>(initialProcess);
	const [curFormTemplate, _setCurFormTemplate] = useState<IForm | null>(
		initialProcess.forms?.[0] ?? null,
	);
	const [currentFormLocation, setCurrentFormLocation] =
		useState<FormLocation | null>(
			initialProcess.forms?.[0]
				? { kind: "root", formId: initialProcess.forms[0].form_id }
				: null,
		);



	//////////////////////////////////////
	//////// form level functions ////////0
	//////////////////////////////////////

	// this funciton updates any form in the template
	const updateFormInTemplate = (updatedForm: IForm) => {
		setProcessTemplate((prev) =>
			replaceFormById({
				process: prev,
				formToReplace: updatedForm,
			}),
		);
		setCurFormTemplate(updatedForm);
	}


	// this function is used to set the current form template,
	// it does not persist the form in the process template
	const setCurFormTemplate = (form: IForm | null) => {
		_setCurFormTemplate(form);
	};

	// this function handles the logic for changing the current form
	const updateCurrentForm = (updater: (form: IForm) => IForm) => {
		_setCurFormTemplate((prev) => {
			if (!prev) return prev;
			return updater(prev);
		});
	};

	// this function only persists the form in the process template, but does not change the current form
	const persistCurrentForm = () => {
		if (!curFormTemplate) return;

		setProcessTemplate((prev) =>
			replaceFormById({
				process: prev,
				formToReplace: curFormTemplate,
			}),
		);
	};

	// navigation functions for the forms
	const openRootForm = (formId: string) => {
		const targetForm = findFormById(processTemplate, formId);
		if (!targetForm) return;

		setNavigationStack((prev) =>
			currentFormLocation
				? [...prev, { location: currentFormLocation }]
				: prev,
		);

		_setCurFormTemplate(targetForm);
		setCurrentFormLocation({
			kind: "root",
			formId,
		});
	};



	// this function opens a child form for a given parent form and field
	// if the child form does not exist it creates a new one and attaches it to the parent field
	const openChildForm = (parentFormId: string, parentFieldId: string) => {
		const parentForm = findFormById(processTemplate, parentFormId);
		if (!parentForm) return;

		const parentField = (parentForm.form_fields ?? []).find(
			(field) => field.field_id === parentFieldId,
		);
		if (!parentField) return;

		setNavigationStack((prev) =>
			currentFormLocation
				? [...prev, { location: currentFormLocation }]
				: prev,
		);

		if (parentField.child_form) {
			_setCurFormTemplate(parentField.child_form);
			setCurrentFormLocation({
				kind: "child",
				formId: parentField.child_form.form_id,
				parentFormId,
				parentFieldId,
			});
			return;
		}

		const newChildForm = createNewForm();

		const nextProcess = attachChildFormToField({
			process: processTemplate,
			parentFormId,
			parentFieldId,
			childForm: newChildForm,
		});

		setProcessTemplate(nextProcess);
		_setCurFormTemplate(newChildForm);
		setCurrentFormLocation({
			kind: "child",
			formId: newChildForm.form_id,
			parentFormId,
			parentFieldId,
		});
	};




	// this function handles the logic for closing the current form and going back to the previous form in the navigation stack
	const closeCurrentForm = () => {
		if (curFormTemplate) {
			setProcessTemplate((prev) =>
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


	// const closeCurrentForm = () => {
	// 	if (curFormTemplate) {
	// 		setProcessTemplate((prev) =>
	// 			replaceFormById({
	// 				process: prev,
	// 				formToReplace: curFormTemplate,
	// 			}),
	// 		);
	// 	}

	// 	setNavigationStack((prev) => {
	// 		if (prev.length === 0) {
	// 			_setCurFormTemplate(null);
	// 			setCurrentFormLocation(null);
	// 			return prev;
	// 		}

	// 		const nextStack = [...prev];
	// 		const previousEntry = nextStack.pop()!;

	// 		const previousForm = findFormById(
	// 			curFormTemplate
	// 				? replaceFormById({
	// 						process: processTemplate,
	// 						formToReplace: curFormTemplate,
	// 					})
	// 				: processTemplate,
	// 			previousEntry.location.formId,
	// 		);

	// 		_setCurFormTemplate(previousForm);
	// 		setCurrentFormLocation(previousEntry.location);

	// 		return nextStack;
	// 	});
	// };


	// this function handles the logic for removing a form from the process template
	const removeForm = (formToRemove: IForm) => {
		let processTemplateCopy = structuredClone(processTemplate);
		processTemplateCopy = removeFormById({
			process: processTemplateCopy,
			formId: formToRemove.form_id,
		});
		setProcessTemplate(processTemplateCopy);
	};

	//// This function handles the logic for changing the current form
	//// first it persists the current form in the process template
	//// it then changes the current form to the new form
	const changeForm = (nextForm: IForm) => {
		persistCurrentForm();
		setCurFormTemplate(nextForm);
	};






	/////////////////////
	//// field level ////
	/////////////////////

	// function for persisting a field in the current form
	const persistField = (newField: IFormField) => {
		if (!curFormTemplate) return;
		const curFormCopy = { ...curFormTemplate };
		curFormCopy.form_fields = curFormCopy.form_fields?.map((field) =>
			field.field_id === newField.field_id ? newField : field,
		);
		setCurFormTemplate(curFormCopy);
	};


	/// function for moving fields between forms
	const moveFieldToForm = (
		destFormId: string,
		origFormId: string,
		curField: IFormField,
	) => {
		setProcessTemplate((prev: IProcess) => {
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
				setCurFormTemplate(destForm);
			} else if (curFormTemplate?.form_id === origFormId) {
				setCurFormTemplate(origForm);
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
	const value = useMemo<ProcessBuilderContextValue>(() => {
		return {
			processTemplate,
			setProcessTemplate,

			curFormTemplate,
			currentFormLocation,
			navigationStack,

			openRootForm,
			openChildForm,
			closeCurrentForm,
			persistCurrentForm,
			updateFormInTemplate,

			updateCurrentForm,
			setCurFormTemplate,
			removeForm,
			changeForm,
			
			// field level functions
			moveFieldToForm,
			persistField,
			removeField,

			// preview state management
			isPreview,
			setIsPreview,


		}
		}, [
			processTemplate,
			curFormTemplate,
			currentFormLocation,
			navigationStack
		])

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


// 	/////////////////////
// 	//// field level ////
// 	/////////////////////
// 	// function for persisting a field in the current form
// 	const persistField = (newField: IFormField) => {
// 		const curFormCopy = { ...curFormTemplate };
// 		curFormCopy.form_fields = curFormCopy.form_fields?.map((field) =>
// 			field.field_id === newField.field_id ? newField : field,
// 		);
// 		setCurFormTemplate(curFormCopy);
// 	};

// 	// function for removing a field from the current form
// 	// it needs to be discriminated between fields with an active flag (already existing in DB)
// 	// and fields with active = null -> those are newly added and can be thrown away savely
// 	const removeField = (fieldToRemove: IFormField) => {
// 		let curFormCopy = structuredClone(curFormTemplate);
// 		logger({
// 			element: "ProcessBuilderMainView.removeField",
// 			message:
// 				"Removing field: " +
// 				fieldToRemove.field_label +
// 				" from form: " +
// 				curFormTemplate.form_name,
// 		});

// 		if (fieldToRemove.active === null) {
// 			curFormCopy.form_fields = curFormCopy.form_fields?.filter(
// 				(f) => f.field_id !== fieldToRemove.field_id,
// 			);
// 		} else {
// 			curFormCopy.form_fields?.forEach((field) => {
// 				if (field.field_id === fieldToRemove.field_id) {
// 					field.active = false;
// 				}
// 			});
// 		}
// 		setCurFormTemplate(curFormCopy);
// 	};

// 	/// function for moving fields between forms
// 	const moveFieldToForm = (
// 		destFormId: string,
// 		origFormId: string,
// 		curField: IFormField,
// 	) => {
// 		setProcessTemplate((prev: IProcess) => {
// 			const next = structuredClone(prev);
// 			let origForm = next.forms.find(
// 				(form) => form.form_id === origFormId,
// 			);
// 			let destForm = next.forms.find(
// 				(form) => form.form_id === destFormId,
// 			);
// 			if (!origForm || !destForm) return prev;

// 			origForm.form_fields = origForm.form_fields?.filter(
// 				(field) => field.field_id !== curField.field_id,
// 			);
// 			destForm.form_fields?.push(curField);

// 			if (curFormTemplate.form_id === destFormId) {
// 				setCurFormTemplate(destForm);
// 			} else if (curFormTemplate.form_id === origFormId) {
// 				setCurFormTemplate(origForm);
// 			}

// 			return next;
// 		});
// 	};

// 	//////////////////////////////////////
// 	//////// form level functions ////////
// 	//////////////////////////////////////

// 	const removeForm = (formToRemove: IForm) => {
// 		let processTemplateCopy = structuredClone(processTemplate);
// 		processTemplateCopy = removeFormById({
// 			process: processTemplateCopy,
// 			formId: formToRemove.form_id,
// 		});
// 		setProcessTemplate(processTemplateCopy);
// 	};

// 	// this function only persists the form in the process template, but does not change the current form
// 	const persistForm = (updatedForm: IForm) => {
// 		let processTemplateCopy = structuredClone(processTemplate);
// 		processTemplateCopy = replaceFormById({
// 			process: processTemplateCopy,
// 			formToReplace: updatedForm,
// 		});
// 		processTemplateCopy.forms = sortAndReassignForms(
// 			processTemplateCopy.forms,
// 		);
// 		if (curFormTemplate.form_id === updatedForm.form_id) {
// 			setCurFormTemplate(updatedForm);
// 		}
// 		setProcessTemplate(processTemplateCopy);
// 	};

// 	//// This function handles the logic for changing the current form
// 	//// first it persists the current form in the process template
// 	//// it then changes the current form to the new form
// 	const changeForm = (nextForm: IForm) => {
// 		persistForm(curFormTemplate);
// 		setCurFormTemplate(nextForm);
// 	};

// 	return (
// 		<ProcessBuilderContext.Provider
// 			value={{
// 				// template management
// 				processTemplate: processTemplate,
// 				setProcessTemplate: setProcessTemplate,

// 				// form management
// 				curFormTemplate: curFormTemplate,
// 				setCurFormTemplate: setCurFormTemplate,
// 				changeForm: changeForm,
// 				persistForm: persistForm,
// 				removeForm: removeForm,

// 				// field management
// 				persistField: persistField,
// 				removeField: removeField,
// 				moveFieldToForm: moveFieldToForm,

// 				// other state management
// 				isPreview: isPreview,
// 				setIsPreview: setIsPreview,
// 			}}
// 		>
// 			{children}
// 		</ProcessBuilderContext.Provider>
// 	);
// }

// // Base hook containing everything
// function useProcessBuilderContext() {
// 	const context = useContext(ProcessBuilderContext);

// 	if (!context) {
// 		throw new Error(
// 			"useProcessBuilderContext must be used within ProcessBuilderProvider",
// 		);
// 	}
// 	return context;
// }

// //////// specific hooks for different values in the context to avoid unnecessary re-renders of components that only use one value from the context ////////

// export function useProcessTemplateContext() {
// 	const { processTemplate, setProcessTemplate } = useProcessBuilderContext();

// 	return {
// 		processTemplate,
// 		setProcessTemplate,
// 	};
// }

// export function useFormTemplateContext() {
// 	const {
// 		curFormTemplate,
// 		setCurFormTemplate,
// 		persistForm,
// 		removeForm,
// 		changeForm,
// 	} = useProcessBuilderContext();

// 	return {
// 		curFormTemplate,
// 		setCurFormTemplate,
// 		persistForm,
// 		removeForm,
// 		changeForm,
// 	};
// }

// export function useFieldTemplateContext() {
// 	const { persistField, removeField, moveFieldToForm } =
// 		useProcessBuilderContext();

// 	return {
// 		persistField,
// 		removeField,
// 		moveFieldToForm,
// 	};
// }

// export function usePreviewContext() {
// 	const { isPreview, setIsPreview } = useProcessBuilderContext();

// 	return {
// 		isPreview,
// 		setIsPreview,
// 	};
// }
