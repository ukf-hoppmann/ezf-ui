import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { ApiUrls } from "../ApiConstants";
import { PatientCore } from "../Entities/CorePatientEntities";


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


        /////////////////////////////
        //////// SeqManager functions
            

        getPatientList: builder.query<PatientCore[], void> ({
            query: () => ({
                url: ApiUrls.loadPatientList,
            })
        }),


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
} = patientManagerApi;