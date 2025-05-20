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

export interface ILogInfo {
  aria_label: string;
  action: string;
  message: string;
}

interface ILogger {
  logLevel: LogLevels;
  logInfo: ILogInfo;
  screen?: boolean
  screenOnly?: boolean
}

export default function logger(props: ILogger) {
  const { logLevel, logInfo, screen, screenOnly} = props;
  const confLogLevel: LogLevels = getConfig().logLevel;
  const dispatch = store.dispatch;


    const getLogString = () => {
        let logArray: string[] = new Array

        if (logInfo.aria_label)
            logArray.push("origin: " + logInfo.aria_label)

        if (logInfo.action)
            logArray.push("action: " + logInfo.action)

        if (logInfo.message)
            logArray.push(logInfo.message)

        return logArray.join(" | ")    
    }



  const postLog = () => {
    const logMessage = getLogString()
    if (screen || screenOnly){
        console.log(logMessage);
        
    }

    if (!screenOnly) {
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
        if (screen) {

        }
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
