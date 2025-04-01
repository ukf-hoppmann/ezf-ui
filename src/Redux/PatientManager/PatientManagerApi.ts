import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { ApiUrls } from "../ApiConstants";
import { PatientCore } from "../Entities/CorePatientEntities";
import { Form, Patient, Process } from "../Entities/ProcessManagerEntities";


export const patientManagerApi = createApi({
    reducerPath: 'eazyApi',
    baseQuery: fetchBaseQuery({ 
        baseUrl: ApiUrls.molgenDbBaseUrl,
        credentials: 'include',
    }),

    endpoints: (builder) => ({
        
        // simple test endpoint
        getTest: builder.query<Boolean, void> ({
            query: () => ({
                url: ApiUrls.getTestEndpoint,
            }),
        }),


        //////////////////////////////////
        //////// Patientmanager functions
            

        getPatientList: builder.query<PatientCore[], void> ({
            query: () => ({
                url: ApiUrls.loadPatientList,
            })
        }),



        /////////////////////////////////
        //////// Processmanager functions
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


        getProcessByProcessId: builder.query<Process, string> ({
            query: (processId) => ({
                url: ApiUrls.getFormListByProcessId + "/" + processId,
            }),
        }),


        getFieldListByProcessIdAndFormId: builder.query<Form, {processId: string, formId: string}> ({
            query: (args) => ({
                url: ApiUrls.getFieldListByFormId + "/" + args.processId + "/" + args.formId,
            }),
        }),


        postProcessFormValues: builder.mutation<boolean, {patientId: string, processId: string, form: Form}>({
            query: (args) => ({
                url: ApiUrls.persistProcessForm + "/" + args.patientId + "/" + args.processId,
                method: 'POST',
                body: args.form
            }),
        })
        



        // getWithParam: builder.query<PatientCore, string> ({
        //     query: (queryParam) => ({
        //         url: ApiUrls.loadPatientList + "/" + queryParam,
        //     })
        // })


    }),
});



export const { 
    useGetTestQuery,
    useGetPatientListQuery,
    useGetProcessListByPizQuery,
    useGetProcessByProcessIdQuery,
    useGetFieldListByProcessIdAndFormIdQuery,
    useLazyGetFieldListByProcessIdAndFormIdQuery,
    useGetProcessTemplateListQuery,
    useLazyGetProcessTemplateListQuery,
    usePostProcessFormValuesMutation,
} = patientManagerApi;