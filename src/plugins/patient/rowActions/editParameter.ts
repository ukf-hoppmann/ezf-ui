/** The view parameter next to the table: `edit=1` opens the master data form, `edit=new` the creation. It belongs to the page and is dropped when the view changes. */
export const editParameter = "edit";

/** The values of `editParameter` per mode that has a form. */
export const editParameterValue = { edit: "1", new: "new" } as const;
