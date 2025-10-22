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

export type LogLevels = 'debug' | 'info' | 'warn' | 'error';


//// object logger function
//// Logs an object with additional context information.
//// Objects on screen are logged using console.log, and a stringified version is sent to the logging API.

export interface IObjectLogger {
  logObject: any;
  message?: string | undefined;
  element ?: string;
  logLevel?: LogLevels;
  action?: string;
  post?: boolean;
  screen?: boolean;
}



export function objectLogger({
  logLevel = "debug",
  element,
  logObject,
  action,
  message,
  screen = true,
  post = true
}: IObjectLogger) {

  if (screen) {
    message ? console.log(message) : null;
    console.log(logObject);
  }


  if (message) {
    message = message + " | object: " + JSON.stringify(logObject)
  } else {
    message = "object: " + JSON.stringify(logObject)
  }


  logger({
    logLevel,
    action,
    element,
    message,
    screen: false,
    post
  })
  

}



//// basic logger function
/// Logs a message based on the specified log level and configuration.


export interface ILogger {
  logLevel?: LogLevels;
  element ?: string;
  action?: string;
  message: string | undefined;
  post?: boolean;
  screen?: boolean;

}

export default function logger({
  logLevel = "debug", 
  element,
  action,
  message,
  screen = true,
  post = true
}: ILogger) {

  const confLogLevel: LogLevels = getConfig().logLevel;
  const dispatch = store.dispatch;


  const postLog = () => {
    const fullLogMessage = getLogString({element, action, message});
    if (screen){
        console.log(fullLogMessage);

    }

    if (post) {
        return dispatch(
          loggerApi.endpoints.postLog.initiate({
            logLevel: confLogLevel,
            logMessage: fullLogMessage,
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



const getLogString = ({element, action, message}: ILogger) => {
        let logArray: string[] = new Array

        if (element)
            logArray.push("origin: " + element)

        if (action)
            logArray.push("action: " + action)

        if (message)
            logArray.push(message)

        return logArray.join(" | ")    
    }