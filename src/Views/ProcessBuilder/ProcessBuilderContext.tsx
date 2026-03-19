import { createContext, useContext, useEffect, useMemo, useState } from "react";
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

	openChildForm: ({parentFormId, parentFieldId}: {parentFormId: string, parentFieldId: string}) => void;
	closeCurrentForm: () => void;
	persistCurrentForm: () => void;

	updateCurrentForm: (updater: (form: IForm) => IForm) => void;
	setCurFormTemplate: (form: IForm | null) => void;

	removeForm: (formToRemove: IForm) => void;
	changeRootForm: (nextForm: IForm) => void;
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


	useEffect(() => {
	console.log("ProcessBuilderProvider MOUNT");

	return () => {
		console.log("ProcessBuilderProvider UNMOUNT");
	};
}, []);


	initialProcess = initialProcess ?? initProcess();

	// curFormTemplate is the currently edited working copy.
	// processTemplate is the persisted tree source of truth.
	// currentFormLocation points to where curFormTemplate belongs in the tree.
	// navigationStack stores only previous navigation contexts.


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

	// // navigation functions for the forms
	// const changeRootForm = (formId: string) => {
	// 	const targetForm = findFormById(processTemplate, formId);
	// 	if (!targetForm) return;

	// 	setNavigationStack((prev) =>
	// 		currentFormLocation
	// 			? [...prev, { location: currentFormLocation }]
	// 			: prev,
	// 	);

	// 	_setCurFormTemplate(targetForm);
	// 	setCurrentFormLocation({
	// 		kind: "root",
	// 		formId,
	// 	});
	// };



	const openChildForm = ({
		parentFormId,
		parentFieldId,
	}: {
		parentFormId: string;
		parentFieldId: string;
	}) => {

		

		// 1) aktuellen Prozessbaum auf Basis der offenen Arbeitskopie synchronisieren
		const persistedProcess =
			curFormTemplate != null
				? replaceFormById({
						process: processTemplate,
						formToReplace: curFormTemplate,
					})
				: processTemplate;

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

		if (parentField.child_form) {
			// vorhandene Child-Form wieder öffnen
			targetChildForm = parentField.child_form;
		} else {
			// neue Child-Form erzeugen und sofort im Baum verankern
			const newChildForm = createNewForm();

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
		setProcessTemplate(nextProcess);
		setNavigationStack(nextStack);
		_setCurFormTemplate(targetChildForm);
		setCurrentFormLocation({
			kind: "child",
			formId: targetChildForm.form_id,
			parentFormId,
			parentFieldId,
		});
	};




	// this function opens a child form for a given parent form and field
	// if the child form does not exist it creates a new one and attaches it to the parent field
	// const openChildForm = ({parentFormId, parentFieldId}: {parentFormId: string, parentFieldId: string}) => {
	// 	const parentForm = findFormById(processTemplate, parentFormId);
	// 	if (!parentForm) return;

	// 	const parentField = (parentForm.form_fields ?? []).find(
	// 		(field) => field.field_id === parentFieldId,
	// 	);
	// 	if (!parentField) return;

	// 	setNavigationStack((prev) =>
	// 		currentFormLocation
	// 			? [...prev, { location: currentFormLocation }]
	// 			: prev,
	// 	);

	// 	if (parentField.child_form) {
	// 		_setCurFormTemplate(parentField.child_form);
	// 		setCurrentFormLocation({
	// 			kind: "child",
	// 			formId: parentField.child_form.form_id,
	// 			parentFormId,
	// 			parentFieldId,
	// 		});
	// 		return;
	// 	}

	// 	const newChildForm = createNewForm();

	// 	const nextProcess = attachChildFormToField({
	// 		process: processTemplate,
	// 		parentFormId,
	// 		parentFieldId,
	// 		childForm: newChildForm,
	// 	});

	// 	setProcessTemplate(nextProcess);
	// 	_setCurFormTemplate(newChildForm);
	// 	setCurrentFormLocation({
	// 		kind: "child",
	// 		formId: newChildForm.form_id,
	// 		parentFormId,
	// 		parentFieldId,
	// 	});
	// };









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
	const changeRootForm = (nextForm: IForm) => {
		persistCurrentForm();
		setNavigationStack([{location: {kind: "root", formId: nextForm.form_id}}])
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

			openChildForm,
			closeCurrentForm,
			persistCurrentForm,
			updateFormInTemplate,

			updateCurrentForm,
			setCurFormTemplate,
			removeForm,
			changeRootForm,
			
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
