import { ApiUrls } from "../ApiConstants";
import { baseMolgenApi } from "../BaseApis";



export const loggerApi = baseMolgenApi
.enhanceEndpoints({})

.injectEndpoints({
    endpoints: (builder) => ({

        postLog: builder.mutation<boolean, {logLevel: string, logText: string}>({
            query: (args) => ({
                url: ApiUrls.postUiLog + "/" + args.logLevel,
                method: 'POST',
                body: args.logText
            })
        })

    })
})

export const {
    usePostLogMutation
} = loggerApi