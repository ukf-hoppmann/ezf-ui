import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import Config from "../../General/Config/Config.ts.tmp";
import { ApiUrls } from "../Api/ApiConstants";

export const authApi = createApi ({
    reducerPath: 'authApi',
    baseQuery: fetchBaseQuery({
        baseUrl: ApiUrls.molgenDbBaseUrl,
        credentials: 'include',
        headers: {
            'x-api-key': Config.apiConfig.apiKey
            // 
        }
    }),

    endpoints: (builder) => ({

        // get url to redirect to LDAP
        getLoginUrl: builder.query<string, void>({
            query: () => ({
                headers: {
                    'content-type': 'plain/text',
                    'x-api-key': Config.apiConfig.apiKey,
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