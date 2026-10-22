import { skipToken } from "@reduxjs/toolkit/query";
import { useMemo } from "react";
import { useGetEntryQuery, useGetFormQuery } from "./api";
import { applyBoolPresets } from "./applyBoolPresets";
import { nodeFormRequest } from "./nodeFormRequest";
import type { FormNode, ProcessTree } from "./processTree";
import type { Form } from "./types";

export type NodeFormState = { status: "loading" } | { status: "error"; retry(): void } | { status: "ready"; form: Form };

/**
 * The form of a node of the tree, loaded as `nodeFormRequest` says. A form
 * from the template is new: it has no `form_value_id` and gets the yes/no
 * presets. An entry the backend does not deliver counts as an error.
 */
export function useNodeForm(tree: ProcessTree, node: FormNode): NodeFormState {
	const request = nodeFormRequest(tree, node);
	const formQuery = useGetFormQuery(request.kind === "form" ? { template: request.template, pid: request.pid, formId: request.formId } : skipToken);
	const entryQuery = useGetEntryQuery(
		request.kind === "entry" ? { pid: request.pid, formId: request.formId, parentFormValueId: request.parentFormValueId, formValueId: request.formValueId } : skipToken,
	);
	const query = request.kind === "form" ? formQuery : entryQuery;
	const fromTemplate = request.kind === "form" && request.template;
	const data = query.currentData;

	return useMemo((): NodeFormState => {
		if (query.isError || data === null) return { status: "error", retry: () => void query.refetch() };
		if (data === undefined) return { status: "loading" };
		return { status: "ready", form: fromTemplate ? applyBoolPresets({ ...data, form_value_id: undefined }) : data };
	}, [query, data, fromTemplate]);
}
