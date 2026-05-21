import { useDraggable } from "@dnd-kit/core";
import { IFormField } from "../../../Redux/Entities/ProcessManagerEntities";
import { useProcessBuilderContext } from "../ProcessBuilderContext/ProcessBuilderContext";
import BuilderBooleanField from "../SelectionPanel/FieldSelections/BuilderBooleanField";
import BuilderDateField from "../SelectionPanel/FieldSelections/BuilderDateField";
import BuidlerDateTimeField from "../SelectionPanel/FieldSelections/BuilderDateTimeField";
import BuilderEnumField from "../SelectionPanel/FieldSelections/BuilderEnumField";
import BuilderFloatField from "../SelectionPanel/FieldSelections/BuilderFloatField";
import BuilderFormField from "../SelectionPanel/FieldSelections/BuilderFormField";
import BuilderIntegerField from "../SelectionPanel/FieldSelections/BuilderIntegerField";
import BuilderStringField from "../SelectionPanel/FieldSelections/BuilderStringField";


// export default function RemovedFields() {
//     const {processTemplate} = useProcessBuilderContext()
//     return (
//         <>
//             {processTemplate.forms?.map(form => 
//                 form.form_fields?.map(curField => 
//                     (curField.active === false ) ? <RemovedElement curField={curField} key={curField.field_id} /> : <h3>{curField.field_label}</h3>
//                 )
//             )}
//         </>
//     );

// }

export default function RemovedFields() {
	const { processTemplate } = useProcessBuilderContext();

    // extract all removed field from the entire form template, including child forms
    const getRemovedFields = (fields: IFormField[]): IFormField[] => {
		return fields.flatMap((field) => {
			const removedChildFields =
				field.child_forms?.flatMap((childForm) =>
					getRemovedFields(childForm.form_fields ?? []),
				) ?? [];

			return field.active === false
				? [field, ...removedChildFields]
				: removedChildFields;
		});
	};

	const removedFields =
		processTemplate.forms?.flatMap((form) =>
			getRemovedFields(form.form_fields ?? []),
		) ?? [];

    // Show the removed fields in the UI, allowing them to be draggable
	return (
		<>
			{removedFields.map((curField) => (
				<RemovedElement curField={curField} key={curField.field_id} />
			))}
		</>
	);
}





interface IRemovedElement {
    curField: IFormField
}

function RemovedElement({curField}: IRemovedElement) {

    const drag = useDraggable({
        id: "RemovedField_" + curField.field_id,
        data: curField
    })

    switch (curField.field_type) {
        case "str":
            return(
                <BuilderStringField dragFunction={drag} labelText={curField.field_label}/>
            )
            break
        case "integer":
            return(
                <BuilderIntegerField dragFunction={drag} labelText={curField.field_label}/>
            )
            break

        case "float":
            return(
                <BuilderFloatField dragFunction={drag} labelText={curField.field_label}/>
            )
            break

        case "date":
            return(
                <BuilderDateField dragFunction={drag} labelText={curField.field_label}/>
            )
            break

        case "datetime":
            return(
                <BuidlerDateTimeField dragFunction={drag} labelText={curField.field_label}/>
            )
            break

        case "enum":
            return(
                <BuilderEnumField dragFunction={drag} labelText={curField.field_label}/>
            )
            break

        case "bool":
            return(
                <BuilderBooleanField dragFunction={drag} labelText={curField.field_label}/>
            )
            break

        case "form":
            return(
                <BuilderFormField dragFunction={drag} labelText={curField.field_label}/>
            )

        case "fieldList":
            return(
                null
            )
            break
    }
}