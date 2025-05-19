import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { ApiUrls } from "../ApiConstants";
import { IPatientCore } from "../Entities/CorePatientEntities";
import { IForm, IProcess } from "../Entities/ProcessManagerEntities";


export const patientManagerApi = createApi({
    reducerPath: 'patientManagerApi',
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
            

        getPatientList: builder.query<IPatientCore[], void> ({
            query: () => ({
                url: ApiUrls.loadPatientList,
            }),
            providesTags: ['PatientList']
        }),


        /////////////////////////////////
        //////// Processmanager functions

        //// Template based
        getTemplateProcessList: builder.query<IProcess[], void> ({
            query: () => ({
                url: ApiUrls.getTemplateProcessList,
            }),
            providesTags: ['ProcessList'],
        }),


        getTemplateProcess: builder.query<IProcess, string> ({
            query: (processId) => ({
                url: ApiUrls.getTemplateProcess + "/" + processId,
            }),
            providesTags: ['Process'],
        }),

        getTemplateForm: builder.query<IForm, {processId: string, formId: string}> ({
            query: (args) => ({
                url: ApiUrls.getTemplateForm + "/" + args.processId + "/" + args.formId,
            }),
            providesTags: ['Form'],
        }),



        //// patient based
        getProcessListByPatientId: builder.query<IProcess[], string> ({
            query: (patientId) => ({
                url: ApiUrls.getProcessListByPatientId + "/" + patientId,
            }),
            providesTags: ['ProcessList'],
        }),

        // getProcessByProcessValueId: builder.query<IProcess, {processValueId: string}> ({
        //     query: (args) => ({
        //         url: ApiUrls.getProcessByProcessValueId + "/" + args.processValueId + "/"
        //     }),
        //     providesTags: ['Process'],
        // }),

        // getFormByPatientid: builder.query<IForm, {processValueId: string, formId: string}> ({
        //     query: (args) => ({
        //         url: ApiUrls.getFormByProcessValueId + "/" + args.processValueId + "/" + args.formId
        //     }),
        //     providesTags: ['Form'],
        // }),




        // combined
        getProcessById: builder.query<IProcess, {fetchId: string, isTemplate: boolean}> ({
            query: (args) => ({
                url: ApiUrls.getProcessById + "/" + args.isTemplate + "/" + args.fetchId 
            }),
            providesTags: ['Process'],
        }),

        getFormById: builder.query<IForm, {isTemplate: boolean, fetchId: string, formId: string}> ({
            query: (args) => ({
                url: ApiUrls.getFormById + "/" + args.isTemplate + "/" + args.fetchId + "/" + args.formId
            }),
            providesTags: ['Form'],
        }),



        //// persist data
        // postProcessFormValues: builder.mutation<boolean, {processValueId: string | null, patientId: string, processId: string, form: IForm}>({
        //     query: (args) => ({
                
        //         url: ApiUrls.persistProcessForm + "/" + args.processValueId + "/" + args.patientId + "/" + args.processId,
        //         method: 'POST',
        //         body: args.form
        //     }),
        //     invalidatesTags: ['ProcessList', 'Process', 'Form'],
        // }),

        postProcessFormValues: builder.mutation<boolean, {processValueId: string | null, patientId: string, processId: string, form: IForm, isNew: boolean}>({
            query: (args) => ({
                
                url: ApiUrls.persistProcessForm + "/",
                method: 'POST',
                body: {
                    is_new: args.isNew,
                    process_value_id: args.processValueId,
                    patient_id: args.patientId,
                    process_id: args.processId,
                    process_form: args.form
                }
            }),
            invalidatesTags: ['ProcessList', 'Process', 'Form'],
        }),

        


        postPatientData: builder.mutation<boolean, {patientData: IPatientCore, isNew: boolean}>({
            query: (args) => ({
                url: ApiUrls.persistPatient,
                method: 'POST',
                body: {
                    is_new: args.isNew,
                    patient_core: args.patientData
                }
            }),
            invalidatesTags: ['PatientList']
        }),



        
    }),
});



export const { 
    // patient manager
    useGetPatientListQuery,
    useLazyGetPatientListQuery,

    //// process manager
    // template based
    useLazyGetTemplateProcessListQuery,
    useGetTemplateProcessQuery,
    useLazyGetTemplateProcessQuery,
    useLazyGetTemplateFormQuery,

    // // patient based
    useGetProcessListByPatientIdQuery,
    // useLazyGetProcessByProcessValueIdQuery,
    // useLazyGetFormByPatientidQuery,

    //combined
    useLazyGetProcessByIdQuery,
    useLazyGetFormByIdQuery,

    // persisting data
    usePostProcessFormValuesMutation,
    usePostPatientDataMutation,

} = patientManagerApi;