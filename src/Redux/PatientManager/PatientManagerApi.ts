import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { ApiUrls } from "../ApiConstants";
import { PatientCore } from "../Entities/CorePatientEntities";
import { Form, Process } from "../Entities/ProcessManagerEntities";


export const patientManagerApi = createApi({
    reducerPath: 'eazyApi',
    baseQuery: fetchBaseQuery({ 
        baseUrl: ApiUrls.molgenDbBaseUrl,
        credentials: 'include',
    }),

    tagTypes: [
        'PatientList',
        'ProcessList',
        'Process',
        'Form',
    ],
    endpoints: (builder) => ({
        
        //////////////////////////////////
        //////// Patientmanager functions
            

        getPatientList: builder.query<PatientCore[], void> ({
            query: () => ({
                url: ApiUrls.loadPatientList,
            })
        }),



        /////////////////////////////////
        //////// Processmanager functions

        //// Template based
        getTemplateProcessList: builder.query<Process[], void> ({
            query: () => ({
                url: ApiUrls.getTemplateProcessList,
            }),
        }),


        getTemplateProcess: builder.query<Process, string> ({
            query: (processId) => ({
                url: ApiUrls.getTemplateProcess + "/" + processId,
            }),
        }),

        getTemplateForm: builder.query<Form, {processId: string, formId: string}> ({
            query: (args) => ({
                url: ApiUrls.getTemplateForm + "/" + args.processId + "/" + args.formId,
            }),
        }),



        //// patient based
        getProcessListByPatientId: builder.query<Process[], string> ({
            query: (patientId) => ({
                url: ApiUrls.getProcessListByPatientId + "/" + patientId,
            }),
            providesTags: ['Process'],
        }),

        getProcessByPatientId: builder.query<Process, {patientId: string, processId: string}> ({
            query: (args) => ({
                url: ApiUrls.getProcessByProcessId + "/" + args.patientId + "/" + args.processId
            })
        }),

        getFormByPatientid: builder.query<Form, {patientId: string, processId: string, formId: string}> ({
            query: (args) => ({
                url: ApiUrls.getFormByPatientId + "/" + args.patientId + "/" + args.processId + "/" + args.formId
            }),
            providesTags: ['Process'],
        }),




        //// persist data

        postProcessFormValues: builder.mutation<boolean, {processValueId: string | null, patientId: string, processId: string, form: Form}>({
            query: (args) => ({
                url: ApiUrls.persistProcessForm + "/" + args.processValueId + "/" + args.patientId + "/" + args.processId,
                method: 'POST',
                body: args.form
            }),
            invalidatesTags: ['Process'],
        })
        
    }),
});



export const { 
    // patient manager
    useGetPatientListQuery,

    //// process manager
    // template based
    useLazyGetTemplateProcessListQuery,
    useGetTemplateProcessQuery,
    useLazyGetTemplateProcessQuery,
    useLazyGetTemplateFormQuery,

    // patient based
    useGetProcessListByPatientIdQuery,
    useLazyGetFormByPatientidQuery,

    // persisting data
    usePostProcessFormValuesMutation,
} = patientManagerApi;