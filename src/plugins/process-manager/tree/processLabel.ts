import type { TFunction } from "i18next";
import { formatProcessDate } from "./processes";
import type { Process } from "../types";

/** The name of a process or template, or „Prozess ohne Namen“. `t` is that of the namespace `process-manager`. */
export function processName(process: Process, t: TFunction<"process-manager">): string {
	return process.process_name || t("process.unnamed");
}

/** Name and date of a saved process, e.g. „Aufnahme · 2026-10-12 14:03“. */
export function processLabel(process: Process, t: TFunction<"process-manager">): string {
	return `${processName(process, t)} · ${formatProcessDate(process.created_at)}`;
}
