import { ApiUrls } from "../ApiConstants";
import { baseMolgenApi } from "../BaseApis";
import { IPatientCore } from "../Entities/CorePatientEntities";
import { IError } from "../Entities/ModalEntities";
import { IForm, IProcess } from "../Entities/ProcessManagerEntities";
import { IPatientByProcess } from "../Entities/SpecialEntities/ProcessOverview";




/**
 * patientManagerApi is an enhanced RTK Query API slice for managing patient and process data.
 * 
 * @remarks
 * This API provides endpoints for fetching and mutating patient lists, process lists, individual processes, and forms.
 * It supports both template-based and patient-based process management, as well as posting new or updated patient and process form data.
 * 
 * @tagTypes
 * - CleanCache
 * - PatientList
 * - ProcessList
 * - Process
 * - Form
 * 
 * @endpoints
 * - getPatientList: Fetches the complete list of patients.
 * - getPatientListWithParameters: Fetches a filtered list of patients based on URL parameters.
 * - getPatientCountWithParameters: Fetches the count of patients matching given parameters.
 * - getTemplateProcessList: Fetches the list of template processes.
 * - getProcessListByPatientId: Fetches the list of processes for a specific patient.
 * - getProcessById: Fetches a specific process by ID, supporting both template and patient processes.
 * - getFormById: Fetches a specific form by ID, supporting both template and patient forms.
 * - postProcessFormValues: Persists process form values, either creating a new entry or updating an existing one.
 * - postPatientData: Persists patient data, either creating a new patient or updating an existing one.
 * 
 * @example
 * // Usage in a React component
 * const { data: patients } = useGetPatientListQuery();
 * const [postPatient] = usePostPatientDataMutation();
 */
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
            

        // getPatientList: builder.query<IPatientCore[], void> ({
        //     query: () => ({
        //         url: ApiUrls.loadPatientList,
        //     }),
        //     providesTags: ['PatientList', 'CleanCache']
        // }),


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



        //// patient based
        getProcessListByPatientId: builder.query<IProcess[], string> ({
            query: (patientId) => ({
                url: ApiUrls.getProcessListByPatientId + "/" + patientId,
            }),
            providesTags: ['ProcessList', 'CleanCache'],
        }),


        // combined
        
        getProcessById: builder.query<IProcess, string> ({
            query: (urlParams) => ({
                url: ApiUrls.getProcessById + "?param=" + encodeURIComponent(urlParams)
            }),
            providesTags: ['Process', 'CleanCache'],
        }),

        // getProcessById: builder.query<IProcess, {fetchId: string, isTemplate: boolean}> ({
        //     query: (args) => ({
        //         url: ApiUrls.getProcessById + "/" + args.isTemplate + "/" + args.fetchId 
        //     }),
        //     providesTags: ['Process', 'CleanCache'],
        // }),


        getFormById: builder.query<IForm, string> ({
            query: (urlParams) => ({
                url: ApiUrls.getFormByIdParam + "?param=" + encodeURIComponent(urlParams)
            }),
            providesTags: ['Form', 'CleanCache'],
        }),

        // getFormById: builder.query<IForm, {isTemplate: boolean, fetchId: string, formId: string}> ({
        //     query: (args) => ({
        //         url: ApiUrls.getFormById + "/" + args.isTemplate + "/" + args.fetchId + "/" + args.formId
        //     }),
        //     providesTags: ['Form', 'CleanCache'],
        // }),





        //// get patientList by process
        getPatientListByProcess: builder.query<IPatientByProcess[], string>({
            query: (query) => ({
                url: ApiUrls.getPatientListByProcess + query
            })
        }),

        getPatientListByProcessRowCount: builder.query<number, string>({
            query: (query) => ({
                url: ApiUrls.getPatientListByProcessRowCount + query
            })
        }),




        //// Persist form values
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




        
        /////////////////////////
        //// Persist patient data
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


        //// POST: Persist process template
        postProcessTemplate: builder.mutation<IError, {processTemplate: IProcess[]}>({
            query: (args) => ({
                url: ApiUrls.persistProcessTemplate,
                method: 'POST',
                body: {template: args.processTemplate}
            }),
        }),



        
    }),

    overrideExisting: false
    
})



export const { 
    // //// patient manager
    // useGetPatientListQuery,
    // useLazyGetPatientListQuery,
    
    // patients list with parameters (sort, filter, number of entries)
    useGetPatientListWithParametersQuery,
    useLazyGetPatientListWithParametersQuery,
    useLazyGetPatientCountWithParametersQuery,

    //// process manager
    // template based
    useLazyGetTemplateProcessListQuery,
    useGetTemplateProcessListQuery,
    // useGetTemplateProcessQuery,
    // useLazyGetProcessByIdParamQuery,
    useLazyGetProcessByIdQuery,
    useLazyGetFormByIdQuery,

    // process overview
    useLazyGetPatientListByProcessQuery,
    useLazyGetPatientListByProcessRowCountQuery,

    // // patient based
    useGetProcessListByPatientIdQuery,

    //combined

    // persisting data
    usePostProcessFormValuesMutation,
    usePostPatientDataMutation,
    usePostProcessTemplateMutation,

} = patientManagerApi;