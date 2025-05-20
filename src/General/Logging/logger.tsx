import { loggerApi } from "../../Redux/LoggingAndUserinteractions/LoggingApi";
import store from "../../Redux/ReduxStore";
import getConfig from "../Config/config";

export type LogLevels = 'error' | 'warn' | 'info' | 'debug'

interface ILogger {
    logLevel: LogLevels
    logText: string
}

export default function logger(props: ILogger) {
    
    const {logLevel, logText} = props
    const confLogLevel = getConfig().logLevel
    const dispatch = store.dispatch
    // const [postLog] = usePostLogMutation()
    
    
    // console.log(confLogLevel);
    console.log(logLevel);
    console.log(logText);
    
    const promise = dispatch(loggerApi.endpoints.postLog.initiate({logLevel: confLogLevel, logText: logText}))
    
}
