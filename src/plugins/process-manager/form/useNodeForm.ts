import { skipToken } from "@reduxjs/toolkit/query";
import { useMemo } from "react";
import { useGetEntryQuery, useGetFormQuery } from "../api";
import { applyBoolPresets } from "./applyBoolPresets";
import { nodeFormRequest } from "./nodeFormRequest";
import type { FormNode, ProcessTree } from "../tree/processTree";
import type { Form } from "../types";

/** `error` of the state `error` is the error of the request, or an `Error` when the backend delivers no form. */
export type NodeFormState = { status: "loading" } | { status: "error"; error: unknown; retry(): void } | { status: "ready"; form: Form };

/**
 * The form of a node of the tree, loaded as `nodeFormRequest` says. A form
 * from the template is new: it has no `form_value_id` (a provisional entry
 * keeps the ids it was given) and gets the yes/no presets. An entry the backend
 * does not deliver counts as an error. With a `seed` (the copy of an entry) the
 * form is the seed and nothing is loaded.
 */
export function useNodeForm(tree: ProcessTree, node: FormNode, seed?: Form): NodeFormState {
	const request = nodeFormRequest(tree, node);
	const formQuery = useGetFormQuery(request.kind === "form" && !seed ? { template: request.template, pid: request.pid, formId: request.formId } : skipToken);
	const entryQuery = useGetEntryQuery(
		request.kind === "entry" && !seed ? { pid: request.pid, formId: request.formId, parentFormValueId: request.parentFormValueId, formValueId: request.formValueId } : skipToken,
	);
	const query = request.kind === "form" ? formQuery : entryQuery;
	const fromTemplate = request.kind === "form" && request.template;
	const data = query.currentData;

	return useMemo((): NodeFormState => {
		if (seed) return { status: "ready", form: seed };
		if (query.isError || data === null) return { status: "error", error: query.isError ? query.error : new Error("the backend delivered no form"), retry: () => void query.refetch() };
		if (data === undefined) return { status: "loading" };
		if (!fromTemplate) return { status: "ready", form: data };
		// A provisional entry has the ids it keeps when saved; any other form from the template is not saved yet and gets its id from the backend.
		const ids = node.provisional ? { form_value_id: node.form_value_id, parent_form_value_id: node.parent_form_value_id } : { form_value_id: undefined };
		return { status: "ready", form: applyBoolPresets({ ...data, ...ids }) };
	}, [seed, query, data, fromTemplate, node.provisional, node.form_value_id, node.parent_form_value_id]);
}
