import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { ApiUrls } from "../Api/ApiConstants";

export const authApi = createApi ({

    reducerPath: 'authApi',
    baseQuery: fetchBaseQuery({
        baseUrl: ApiUrls.molgenDbBaseUrl,
        credentials: 'include',
    }),

    endpoints: (builder) => ({

        // get url to redirect to LDAP
        getLoginUrl: builder.query<string, void>({
            query: () => ({
                headers: {
                    'content-type': 'plain/text',
                },
                url: ApiUrls.getLoginUrl,
            }),
        }),


        getLogoutUrl: builder.query<string, void>({
            query: () => ({
                url: ApiUrls.getLogoutUrl,
            })
        }),


        getLogout: builder.query<string, void>({
            query: () => ({
                url: ApiUrls.getLogout,
            })
        }),

    })
});


export const {
    useLazyGetLoginUrlQuery,
    useLazyGetLogoutUrlQuery,
    useLazyGetLogoutQuery,
} = authApi