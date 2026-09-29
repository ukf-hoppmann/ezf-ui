
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { ApiUrls } from "./ApiConstants";

export const BaseMolgenApi = createApi({
    reducerPath: 'baseMolgenApi',
    baseQuery: fetchBaseQuery({ 
        baseUrl: ApiUrls.molgenDbBaseUrl,
        credentials: 'include',
    }),
    endpoints: () => ({}),

})
.enhanceEndpoints({
    addTagTypes:[
        'CleanCache',
        'PatienManagerCache',
    ]
})