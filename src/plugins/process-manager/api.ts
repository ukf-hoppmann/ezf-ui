import { createPluginApi } from "../../core";
import { sortNewestFirst } from "./processes";
import type { Process } from "./types";

/** The URL of an endpoint of the backend's ProcessTracker: its parameters go URL-encoded into `?param=`. */
const withParam = (endpoint: string, param: string) => `${endpoint}?param=${encodeURIComponent(param)}`;

/**
 * The plugin's own API with its own cache, key `process-manager.api`. For now
 * on the existing endpoints of the backend (spec STORY-013, section API).
 */
export const processManagerApi = createPluginApi(
	"process-manager",
	(build) => ({
		/** The saved processes of the patient with this id (not the PIZ), the newest first. */
		getProcesses: build.query<Process[], string>({
			query: (patientId) => ({ url: withParam("getProcessListById", `template=false&pid=${patientId}`) }),
			transformResponse: (processes: Process[]) => sortNewestFirst(processes),
			providesTags: (_result, _error, patientId) => [{ type: "ProcessList", id: patientId }],
		}),
		/** The templates a new process can be made from. */
		getTemplates: build.query<Process[], void>({
			query: () => ({ url: withParam("getProcessListById", "template=true") }),
			providesTags: [{ type: "TemplateList" }],
		}),
	}),
	{ tagTypes: ["ProcessList", "TemplateList"] },
);

export const { useGetProcessesQuery, useGetTemplatesQuery } = processManagerApi;
