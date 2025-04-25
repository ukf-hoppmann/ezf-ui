import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { ApiUrls } from "../ApiConstants";
import getConfig from "../../General/Config/config";

export const loginApi = createApi ({
    reducerPath: 'loginApi',
    baseQuery: fetchBaseQuery({
        baseUrl: ApiUrls.molgenDbBaseUrl,
        credentials: 'include',
        headers: {
            'x-api-key': getConfig().apiKey,
            // 
        }
    }),

    endpoints: (builder) => ({

        // get url to redirect to LDAP
        getLoginUrl: builder.query<string, void>({
            query: () => ({
                headers: {
                    'content-type': 'plain/text',
                    'x-api-key': getConfig().apiKey,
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
} = loginApi