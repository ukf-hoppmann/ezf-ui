import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Tab } from "@mui/icons-material";
import { FormControlLabel } from "@mui/material";
import { IForm } from "../../../Redux/Entities/ProcessManagerEntities";
import { useProcessBuilderContext } from "../ProcessBuilderContext/ProcessBuilderContext";

export default function RemovedForms() {
    const {processTemplate} = useProcessBuilderContext()
    return (
        processTemplate.forms?.map((form: IForm) =>
            (form.active || form.active === null) ? null : <RemovedElement curForm={form} key={form.form_id} />
        )   
    )

}


// This would be needed if child form should also be shown in the removed elements view, 
// But sofar they are removed as field, not as form. Thus there are only root forms
// export default function RemovedForms() {
// 	const { processTemplate } = useProcessBuilderContext();

// 	const getRemovedForms = (forms: IForm[]): IForm[] => {
// 		return forms.flatMap((form) => {
// 			const removedChildForms =
// 				form.form_fields?.flatMap((field) =>
// 					getRemovedForms(field.child_forms ?? []),
// 				) ?? [];

// 			return form.active === false
// 				? [form, ...removedChildForms]
// 				: removedChildForms;
// 		});
// 	};

// 	const removedForms = getRemovedForms(processTemplate.forms ?? []);

// 	return (
// 		<>
// 			{removedForms.map((form) => (
// 				<RemovedElement curForm={form} key={form.form_id} />
// 			))}
// 		</>
// 	);
// }




interface IRemovedElement {
    curForm: IForm
}

function RemovedElement({curForm}: IRemovedElement) {


    const drag = useDraggable({
        id: "RemovedForm_" + curForm.form_id,
        data: curForm
    })
    
    const style = {
            transform: CSS.Translate.toString(drag.transform),
        };
    

    return (
        <FormControlLabel 
            control={<Tab fontSize="large"/>}
            ref={drag.setNodeRef}
            style={style}
            {...drag.listeners}
            {...drag.attributes}
            label={curForm.form_label}                
        />

    )
}