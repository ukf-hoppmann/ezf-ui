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

    refetchOnMountOrArgChange: true,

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
            providesTags: ['ProcessList'],
        }),


        getTemplateProcess: builder.query<Process, string> ({
            query: (processId) => ({
                url: ApiUrls.getTemplateProcess + "/" + processId,
            }),
            providesTags: ['Process'],
        }),

        getTemplateForm: builder.query<Form, {processId: string, formId: string}> ({
            query: (args) => ({
                url: ApiUrls.getTemplateForm + "/" + args.processId + "/" + args.formId,
            }),
            providesTags: ['Form'],
        }),



        //// patient based
        getProcessListByPatientId: builder.query<Process[], string> ({
            query: (patientId) => ({
                url: ApiUrls.getProcessListByPatientId + "/" + patientId,
            }),
            providesTags: ['ProcessList'],
        }),

        getProcessByProcessValueId: builder.query<Process, {processValueId: string}> ({
            query: (args) => ({
                url: ApiUrls.getProcessByProcessValueId + "/" + args.processValueId + "/"
            }),
            providesTags: ['Process'],
        }),

        getFormByPatientid: builder.query<Form, {processValueId: string, formId: string}> ({
            query: (args) => ({
                url: ApiUrls.getFormByProcessValueId + "/" + args.processValueId + "/" + args.formId
            }),
            providesTags: ['Form'],
        }),




        // combined
        getProcessById: builder.query<Process, {fetchId: string, isTemplate: boolean}> ({
            query: (args) => ({
                url: ApiUrls.getProcessById + "/" + args.isTemplate + "/" + args.fetchId 
            }),
            providesTags: ['Process'],
        }),

        getFormById: builder.query<Form, {isTemplate: boolean, fetchId: string, formId: string}> ({
            query: (args) => ({
                url: ApiUrls.getFormById + "/" + args.isTemplate + "/" + args.fetchId + "/" + args.formId
            }),
            providesTags: ['Form'],
        }),



        //// persist data

        postProcessFormValues: builder.mutation<boolean, {processValueId: string | null, patientId: string, processId: string, form: Form}>({
            query: (args) => ({
                url: ApiUrls.persistProcessForm + "/" + args.processValueId + "/" + args.patientId + "/" + args.processId,
                method: 'POST',
                body: args.form
            }),
            invalidatesTags: ['ProcessList', 'Process', 'Form'],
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
    useLazyGetProcessByProcessValueIdQuery,
    useLazyGetFormByPatientidQuery,

    //combined
    useLazyGetProcessByIdQuery,
    useLazyGetFormByIdQuery,

    // persisting data
    usePostProcessFormValuesMutation,
} = patientManagerApi;