import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CheckBoxOutlinedIcon from "@mui/icons-material/CheckBoxOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import ListIcon from "@mui/icons-material/List";
import NumbersIcon from "@mui/icons-material/Numbers";
import ScheduleIcon from "@mui/icons-material/Schedule";
import TextFieldsIcon from "@mui/icons-material/TextFields";
import type { ComponentType } from "react";
import type { FieldType } from "../../process-manager";

/**
 * The types of the paper „Hinzufügen“, grouped under the subtitles of the list. A subform field is not
 * among them: it comes from the building block „Formular“. The type of a field is fixed once it is created.
 */
export const fieldTypeGroups = [
	{ id: "textAndNumbers", types: ["str", "integer", "float"] },
	{ id: "time", types: ["date", "datetime"] },
	{ id: "choice", types: ["enum", "bool"] },
] as const satisfies readonly { id: string; types: readonly FieldType[] }[];

/** The types a field can be created with by a click, in the order of the list. */
export const fieldTypes = fieldTypeGroups.flatMap((group) => group.types);

/** The icon of a type in the list of the fields and in the paper „Hinzufügen“. */
export const fieldTypeIcons: Record<"str" | "integer" | "float" | "date" | "datetime" | "enum" | "bool" | "form", ComponentType<{ fontSize?: "small" }>> = {
	str: TextFieldsIcon,
	integer: NumbersIcon,
	float: NumbersIcon,
	date: CalendarMonthIcon,
	datetime: ScheduleIcon,
	enum: ListIcon,
	bool: CheckBoxOutlinedIcon,
	form: FolderOutlinedIcon,
};
