import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CheckBoxOutlinedIcon from "@mui/icons-material/CheckBoxOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import ListIcon from "@mui/icons-material/List";
import NumbersIcon from "@mui/icons-material/Numbers";
import ScheduleIcon from "@mui/icons-material/Schedule";
import TextFieldsIcon from "@mui/icons-material/TextFields";
import type { ComponentType } from "react";
import type { FieldType } from "../process-manager";

/** The types a field can have, in the order of the menu „+ Feld“. The type of a field is fixed once it is created. */
export const fieldTypes = ["str", "integer", "float", "date", "datetime", "enum", "bool", "form"] as const satisfies readonly FieldType[];

/** The icon of a type in the list of the fields and in the menu. */
export const fieldTypeIcons: Record<(typeof fieldTypes)[number], ComponentType<{ fontSize?: "small" }>> = {
	str: TextFieldsIcon,
	integer: NumbersIcon,
	float: NumbersIcon,
	date: CalendarMonthIcon,
	datetime: ScheduleIcon,
	enum: ListIcon,
	bool: CheckBoxOutlinedIcon,
	form: FolderOutlinedIcon,
};
