import { LogLevels } from "../../General/Logging/logger";
import { baseMolgenApi } from "../Api/BaseApis";
import { ApiUrls } from "../ApiConstants";


export interface IUiLog {
    logObject?: any
    logLevel?: LogLevels;
    element ?: string;
    action?: string;
    message?: string | undefined;
}




export const loggerApi = baseMolgenApi
.enhanceEndpoints({})

.injectEndpoints({
    endpoints: (builder) => ({

        postLog: builder.mutation<boolean, {log: IUiLog}>({
            query: (args) => ({
                url: ApiUrls.persistUiLog,
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: args.log,
                // body: JSON.stringify("\"" + args.logMessage + "\"")
                
            }),
        })
    })
})

export const {
    usePostLogMutation
} = loggerApi