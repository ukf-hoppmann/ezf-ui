import { ILogInfo } from "../../General/Logging/logger";
import { ApiUrls } from "../ApiConstants";
import { baseMolgenApi } from "../BaseApis";



export const loggerApi = baseMolgenApi
.enhanceEndpoints({})

.injectEndpoints({
    endpoints: (builder) => ({

        postLog: builder.mutation<boolean, {logLevel: string, logMessage: string}>({
            query: (args) => ({
                url: ApiUrls.postUiLog + "/" + args.logLevel,
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: "\"" + args.logMessage + "\"",
                // body: JSON.stringify("\"" + args.logMessage + "\"")
                
            }),
        })
    })
})

export const {
    usePostLogMutation
} = loggerApi