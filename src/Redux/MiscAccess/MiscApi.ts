import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { ApiUrls } from "../ApiConstants";

export const authApi = createApi ({
    reducerPath: 'authApi',
    baseQuery: fetchBaseQuery({
        baseUrl: ApiUrls.molgenDbBaseUrl,
        credentials: 'include',
    }),

    endpoints: (builder) => ({

        // get url to redirect to LDAP
        getBackendVersion: builder.query<string, void>({
            query: () => ({
                url: ApiUrls.getBackendVersion,
            }),
        }),
    })
});


export const {
    useGetBackendVersionQuery
} = authApi