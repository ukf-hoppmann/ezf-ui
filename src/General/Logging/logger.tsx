/**
 * Logs an action based on the specified log level and information.
 *
 * This function determines whether to log and dispatch a log message to the Redux API endpoint
 * based on the current configuration log level and the provided log level. It supports four log levels:
 * 'error', 'warn', 'info', and 'debug'. Depending on the log level, it may log to the console and then post
 * the log message using the Redux store's dispatch mechanism.
 *
 * @param props - The properties required for logging.
 * @param props.logLevel - The level of the log action to be performed. Valid values are:
 *   - 'debug': Always logs regardless of configuration level.
 *   - 'info': Logs if the configuration level is one of 'info', 'warn', or 'error'.
 *   - 'warn': Logs only if the configuration level is 'error'.
 *   - 'error': Logs only if the configuration level is 'error'.
 * @param props.logText - The log message details that include:
 *   - aria_label: A string representing the accessible label.
 *   - action: A string representing the name of the action to be logged.
 *   - log_message: A string containing the actual log message.
 *
 * @remarks
 * The function retrieves the current log level from a configuration file and uses it to determine
 * whether to proceed with logging. It uses Redux's dispatch method to post the log message via an API endpoint.
 * Additionally, the log message is output to the console for debugging purposes.
 */


import { loggerApi } from '../../Redux/LoggingAndUserinteractions/LoggingApi';
import store from '../../Redux/ReduxStore';
import getConfig from '../Config/config';

export type LogLevels = 'error' | 'warn' | 'info' | 'debug';

export interface ILogger {
  logLevel?: LogLevels;
  element ?: string;
  action?: string;
  logMessage: string | undefined;
  post?: boolean;
  screen?: boolean;

}


export default function logger({
  logLevel = "debug", 
  element,
  action,
  logMessage,
  screen = true,
  post = true
}: ILogger) {

  const confLogLevel: LogLevels = getConfig().logLevel;
  const dispatch = store.dispatch;


    const getLogString = () => {
        let logArray: string[] = new Array

        if (element)
            logArray.push("origin: " + element)

        if (action)
            logArray.push("action: " + action)

        if (logMessage)
            logArray.push(logMessage)

        return logArray.join(" | ")    
    }



  const postLog = () => {
    const logMessage = getLogString()
    if (screen){
        console.log(logMessage);
        
    }

    if (post) {
        return dispatch(
          loggerApi.endpoints.postLog.initiate({
            logLevel: confLogLevel,
            logMessage: logMessage,
          })
        );
    }
  };



  switch (confLogLevel) {
    case 'debug':
        postLog()
      break;

    case 'info':
      if (['info', 'warn', 'error'].includes(logLevel)) {
        postLog()
      }
      break;

    case 'warn':
      if (['warn', 'error'].includes(logLevel)) {
        postLog()
      }
      break;

    case 'error':
      if (['error'].includes(logLevel)) {
        postLog()
      }
      break;
  }
}
