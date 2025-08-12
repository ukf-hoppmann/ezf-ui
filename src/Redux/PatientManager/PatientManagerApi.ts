import { ApiUrls } from "../ApiConstants";
import { baseMolgenApi } from "../BaseApis";
import { IPatientCore } from "../Entities/CorePatientEntities";
import { IError } from "../Entities/ErrorEntities";
import { IForm, IProcess } from "../Entities/ProcessManagerEntities";




export const patientManagerApi = baseMolgenApi
    .enhanceEndpoints({
        addTagTypes: [
            'CleanCache',
            'PatientList',
            'ProcessList',
            'Process',
            'Form',
    ],
    })
    .injectEndpoints({
    endpoints: (builder) => ({
        
        //////////////////////////////////
        //////// Patientmanager functions
            

        getPatientList: builder.query<IPatientCore[], void> ({
            query: () => ({
                url: ApiUrls.loadPatientList,
            }),
            providesTags: ['PatientList', 'CleanCache']
        }),


        getPatientListWithParameters: builder.query<IPatientCore[], string>(
            {
                query: (urlParameters) => ({
                    url: ApiUrls.loadPatientListByParam + urlParameters
                }),
                providesTags: ['PatientList', 'CleanCache']
            }
        ),


        getPatientCountWithParameters: builder.query<number, string>(
            {
                query: (urlParameters) => ({
                    url: ApiUrls.loadPatientCount + urlParameters
                }),
                providesTags: ['PatientList', 'CleanCache']
            }
        ),

        /////////////////////////////////
        //////// Processmanager functions

        //// Template based
        getTemplateProcessList: builder.query<IProcess[], void> ({
            query: () => ({
                url: ApiUrls.getTemplateProcessList,
            }),
            providesTags: ['ProcessList', 'CleanCache'],
        }),


        getTemplateProcess: builder.query<IProcess, string> ({
            query: (processId) => ({
                url: ApiUrls.getTemplateProcess + "/" + processId,
            }),
            providesTags: ['Process', 'CleanCache'],
        }),

        getTemplateForm: builder.query<IForm, {processId: string, formId: string}> ({
            query: (args) => ({
                url: ApiUrls.getTemplateForm + "/" + args.processId + "/" + args.formId,
            }),
            providesTags: ['Form', 'CleanCache'],
        }),



        //// patient based
        getProcessListByPatientId: builder.query<IProcess[], string> ({
            query: (patientId) => ({
                url: ApiUrls.getProcessListByPatientId + "/" + patientId,
            }),
            providesTags: ['ProcessList', 'CleanCache'],
        }),


        // combined
        getProcessById: builder.query<IProcess, {fetchId: string, isTemplate: boolean}> ({
            query: (args) => ({
                url: ApiUrls.getProcessById + "/" + args.isTemplate + "/" + args.fetchId 
            }),
            providesTags: ['Process', 'CleanCache'],
        }),

        getFormById: builder.query<IForm, {isTemplate: boolean, fetchId: string, formId: string}> ({
            query: (args) => ({
                url: ApiUrls.getFormById + "/" + args.isTemplate + "/" + args.fetchId + "/" + args.formId
            }),
            providesTags: ['Form', 'CleanCache'],
        }),



        postProcessFormValues: builder.mutation<IError, {processValueId: string | null, patientId: string, processId: string, form: IForm, isNew: boolean}>({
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
            // invalidatesTags: ['ProcessList', 'Process', 'Form'],
            invalidatesTags (_, __, args) {
                if (args.isNew) {
                    return ['ProcessList']
                } else {
                    return ['Form']
                }
            },
        }),

        


        postPatientData: builder.mutation<IError, {patientData: IPatientCore, isNew: boolean}>({
            query: (args) => ({
                url: ApiUrls.persistPatient,
                method: 'POST',
                body: {
                    is_new: args.isNew,
                    patient_core: args.patientData
                },
            }),
            invalidatesTags(_, __, args) {
                
                if (args.isNew) {
                    return ['PatientList']
                } else {
                    return []
                }
            },
        }),

        
    }),
    overrideExisting: false
})

export const { 
    //// patient manager
    useGetPatientListQuery,
    useLazyGetPatientListQuery,
    
    // patients list with parameters (sort, filter, number of entries)
    useGetPatientListWithParametersQuery,
    useLazyGetPatientListWithParametersQuery,
    useLazyGetPatientCountWithParametersQuery,

    //// process manager
    // template based
    useLazyGetTemplateProcessListQuery,
    useGetTemplateProcessQuery,
    useLazyGetTemplateProcessQuery,
    useLazyGetTemplateFormQuery,

    // // patient based
    useGetProcessListByPatientIdQuery,

    //combined
    useLazyGetProcessByIdQuery,
    useLazyGetFormByIdQuery,

    // persisting data
    usePostProcessFormValuesMutation,
    usePostPatientDataMutation,

} = patientManagerApi;