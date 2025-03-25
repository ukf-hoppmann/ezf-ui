import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { Form, Patient, Process } from "../Entities/ProcessManagerEntities";
import { ApiUrls } from "../ApiConstants";



export const processManagerApi = createApi({
    reducerPath: 'processManagerApi',
    baseQuery: fetchBaseQuery({
        baseUrl: ApiUrls.molgenDbBaseUrl,
        credentials: 'include',
    }),
    endpoints: (builder) => ({


        getProcessTemplateList: builder.query<Process[], void> ({
            query: () => ({
                url: ApiUrls.getProcessTemplateList,
            }),
        }),

        
        getProcessListByPiz: builder.query<Patient, string> ({
            query: (piz) => ({
                url: ApiUrls.getProcessListById + "/" + piz,
            }),
        }),


        getFormListByProcessId: builder.query<Process, string> ({
            query: (processId) => ({
                url: ApiUrls.getFormListByProcessId + "/" + processId,
            }),
        }),


        getFieldListByFormId: builder.query<Form, string> ({
            query: (formId) => ({
                url: ApiUrls.getFieldListByFormId + "/" + formId,
            }),
        }),




    })
})

export const {
    useGetProcessListByPizQuery,
    useGetFormListByProcessIdQuery,
    useGetFieldListByFormIdQuery,
    useGetProcessTemplateListQuery,
    useLazyGetProcessTemplateListQuery,
} = processManagerApi;


