import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { ApiUrls } from "../Api/ApiConstants";

export const miscApi = createApi ({
    reducerPath: 'miscApi',
    baseQuery: fetchBaseQuery({
        baseUrl: ApiUrls.molgenDbBaseUrl,
        credentials: 'include',
    }),

    endpoints: (builder) => ({

        
        // get url to redirect to LDAP
        getBackendVersion: builder.query<string, void>({
            query: () => ({
                url: ApiUrls.getBackendVersion,
                responseHandler: 'text'
            }),
        }),
    })
});


export const {
    useGetBackendVersionQuery
} = miscApi