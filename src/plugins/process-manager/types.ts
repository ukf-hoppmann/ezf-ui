/**
 * A process as the backend lists it: a saved process of a patient (with
 * `process_value_id`) or a template (without). The forms of a process come
 * with the skeleton (TASK-066), not with the list.
 */
export interface Process {
	/** The id of the template the process was made from; for a template its own id. */
	process_id: string;
	process_name: string | null;
	/** The id of the saved process; missing for a template. */
	process_value_id?: string;
	/** The position of the current main form, counted from 1. */
	current_step: number;
	changed_at: string;
	created_at: string;
}
