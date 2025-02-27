import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { Patient } from "../Entities/ProcessManagerEntities";
import { ApiUrls } from "../ApiConstants";



export const processManagerApi = createApi({
    reducerPath: 'processManagerApi',
    baseQuery: fetchBaseQuery({
        baseUrl: ApiUrls.molgenDbBaseUrl,
        credentials: 'include',
    }),
    endpoints: (builder) => ({
        getProcessList: builder.query<Patient, string> ({
            query: (piz) => ({
                url: ApiUrls.getProcessListById + "/" + piz,
            }),
        }),
    })
})

export const { useGetProcessListQuery } = processManagerApi;


