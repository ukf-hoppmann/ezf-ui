import { IPatientCore } from "../../Entities/CorePatientEntities";
import { IError } from "../../Entities/ModalEntities";
import { IFieldExtension, IForm, IProcess } from "../../Entities/ProcessManagerEntities";
import { IPatientByProcess } from "../../Entities/SpecialEntities/ProcessOverview";
import { ApiUrls } from "../ApiConstants";
import { BaseMolgenApi } from "../BaseApis";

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
export const patientManagerApi = BaseMolgenApi
    .enhanceEndpoints({
        addTagTypes: [
            'ProcessList',
            'PatientList',
            'Process',
            'Form',
        ],
    })
    .injectEndpoints({
        endpoints: (builder) => ({

            //////////////////////////////////
            //////// Patient endpoints

            getPatientListWithParameters: builder.query<IPatientCore[], string>(
                {
                    query: (urlParameters) => ({
                        url: ApiUrls.loadPatientListByParam + "?query="  + encodeURIComponent(urlParameters)
                    }),
                    providesTags: ['PatientList', 'CleanCache', 'PatienManagerCache']
                }
            ),

            getPatientCountWithParameters: builder.query<number, string>(
                {
                    query: (urlParameters) => ({
                        url: ApiUrls.loadPatientCount + "?query=" + encodeURIComponent(urlParameters)
                    }),
                    providesTags: ['PatientList', 'CleanCache', 'PatienManagerCache']
                }
            ),

            getPatientListByProcess: builder.query<IPatientByProcess[], string>({
                query: (query) => ({
                    url: ApiUrls.getPatientListByProcess + "?param=" + encodeURIComponent(query)
                })
            }),

            getPatientListByProcessRowCount: builder.query<number, string>({
                query: (query) => ({
                    url: ApiUrls.getPatientListByProcessRowCount + "?param=" + encodeURIComponent(query)
                })
            }),

            getPatientView: builder.query<IPatientCore[], string>({
                query: (query) => ({
                    url: ApiUrls.getPatientViewByFilterJson + "?testparams=" + encodeURIComponent(query)
                })
            }),

            getPatientViewCount: builder.query<number, string>({
                query: (query) => ({
                    url: ApiUrls.getPatientViewByFilterJsonCount + "?testparams=" + encodeURIComponent(query)
                })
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
                // invalidatesTags: ["PatientList"]
                invalidatesTags(_, __, args) {
                    
                    if (args.isNew) {
                        return ['PatientList']
                    } else {
                        return []
                    }
                },
            }),


            //////////////////////////////////
            //////// Process endpoints

            getProcessListById: builder.query<IProcess[], string> ({
                query: (urlParams) => ({
                    url: ApiUrls.getProcessListById + "?param=" + encodeURIComponent(urlParams),
                }),
                providesTags: ['ProcessList', 'CleanCache', 'PatienManagerCache'],
            }),

            getProcessById: builder.query<IProcess, string> ({
                query: (urlParams) => ({
                    url: ApiUrls.getProcessById + "?param=" + encodeURIComponent(urlParams)
                }),
                providesTags: ['Process', 'CleanCache', 'PatienManagerCache'],
            }),

            getProcessViewCount: builder.query<number, string>({
                query: (query) => ({
                    url: ApiUrls.getViewByFilterJsonCount + "?testparams=" + encodeURIComponent(query)
                })
            }),

            getProcessView: builder.query<IPatientByProcess[], string>({
                query: (query) => ({
                    url: ApiUrls.getViewByFilterJson + "?testparams=" + encodeURIComponent(query)
                })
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
                invalidatesTags (_, __, args) {
                    if (args.isNew) {
                        return ['ProcessList']
                    } else {
                        return ['Form']
                    }
                },
            }),

            postProcessTemplate: builder.mutation<IError, {processTemplate: IProcess[]}>({
                query: (args) => ({
                    url: ApiUrls.persistProcessTemplate,
                    method: 'POST',
                    body: args.processTemplate
                }),
                invalidatesTags: ['ProcessList', 'Process', 'Form', ]
            }),


            //////////////////////////////////
            //////// Form endpoints

            getFormById: builder.query<IForm, string> ({
                query: (urlParams) => ({
                    url: ApiUrls.getFormByIdParam + "?param=" + encodeURIComponent(urlParams)
                }),
                providesTags: ['Form', 'CleanCache', 'PatienManagerCache'],
            }),

            getChildFormById: builder.query<IForm[], string>({
                query: (urlParams) => ({
                    url: ApiUrls.getChildFormById + "?param=" + encodeURIComponent(urlParams)
                }),
                providesTags: ['Form', 'CleanCache', 'PatienManagerCache'],
            }),

            postChildFormValues: builder.mutation<IError, {processValueId: string | null, patientId: string, processId: string, childForm: IForm, isNew: boolean}>({
                query: (args) => ({
                    url: ApiUrls.persistChildForm + "/",
                    method: 'POST',
                    body: {
                        is_new: args.isNew,
                        process_value_id: args.processValueId,
                        patient_id: args.patientId,
                        process_id: args.processId,
                        child_form: args.childForm
                    }
                }),
                invalidatesTags (_, __, args) {
                    if (args.isNew) {
                        return ['ProcessList']
                    } else {
                        return ['Form']
                    }
                },
            }),


            //////////////////////////////////
            //////// Field endpoints

            getFieldExtensions: builder.query<IFieldExtension, string>({
                query: (urlParams) => ({
                    url: ApiUrls.getFieldExtension + "?param=" + encodeURIComponent(urlParams)
                }),
                providesTags: ['Form', 'CleanCache', 'PatienManagerCache']
            }),


        }),

    overrideExisting: false
    
})



export const { 
    // patients list with parameters (sort, filter, number of entries)
    useGetPatientListWithParametersQuery,
    useLazyGetPatientListWithParametersQuery,
    useLazyGetPatientCountWithParametersQuery,

    // process queries
    useGetProcessListByIdQuery,
    useLazyGetProcessByIdQuery,
    useLazyGetFormByIdQuery,

    // process overview
    useLazyGetPatientListByProcessQuery,
    useLazyGetPatientListByProcessRowCountQuery,

    // json filtered data
    //// patient table
    useLazyGetPatientViewCountQuery,
    useLazyGetPatientViewQuery,
    //// process table
    useLazyGetProcessViewCountQuery,
    useLazyGetProcessViewQuery,

    // Field endpoints
    useLazyGetFieldExtensionsQuery,


    // persisting data
    usePostProcessFormValuesMutation,
    usePostPatientDataMutation,
    usePostProcessTemplateMutation,
    usePostChildFormValuesMutation,

} = patientManagerApi;