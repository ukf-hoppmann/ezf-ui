/**
 * Logging utility functions for EZF UI.
 * 
 * Provides functions to log messages and objects with context information.
 * Logs can be sent to the console and/or posted to a logging API endpoint.
 * 
 * @module General/Logging/logger
 */

/**
 * LogLevels type.
 * Supported log levels: 'debug', 'info', 'warn', 'error'.
 * @typedef {'debug' | 'info' | 'warn' | 'error'} LogLevels
 */

/**
 * IObjectLogger interface.
 * Used for logging objects with additional context.
 * @property {any} logObject - The object to log.
 * @property {string} [message] - Optional message to log.
 * @property {string} [element] - Optional origin element.
 * @property {LogLevels} [logLevel] - Log level.
 * @property {string} [action] - Optional action context.
 * @property {boolean} [post] - Whether to post to API.
 * @property {boolean} [screen] - Whether to log to console.
 */
 
/**
 * ILogger interface.
 * Used for basic message logging.
 * @property {LogLevels} [logLevel] - Log level.
 * @property {string} [element] - Optional origin element.
 * @property {string} [action] - Optional action context.
 * @property {string} message - Message to log.
 * @property {boolean} [post] - Whether to post to API.
 * @property {boolean} [screen] - Whether to log to console.
 */

import { IUiLog, loggerApi } from '../../Redux/LoggingAndUserinteractions/LoggingApi';
import store from '../../Redux/ReduxStore';
import Config from '../Config/Config';

export type LogLevels = 'debug' | 'info' | 'warn' | 'error';


//// object logger function
//// Logs an object with additional context information.
//// Objects on screen are logged using console.log, and a stringified version is sent to the logging API.

export interface IObjectLogger {
  logObject: any;
  message?: string | undefined;
  element?: string;
  logLevel?: LogLevels;
  action?: string;
  post?: boolean;
  screen?: boolean;
}



export function objectLoggerScreen({
  logLevel = "debug",
  element,
  logObject,
  action,
  message,
}: IObjectLogger) {
  objectLogger({
    logObject: logObject,
    logLevel: logLevel,
    element: element,
    action: action,
    message: message,
    screen: true,
    post: false
  })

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
    message ? console.log(message, " ", logObject) : console.log(logObject);
    // console.log(logObject);
    // console.log(JSON.stringify(logObject));
    
  }


  // if (message) {
  //   message = message + " | object: " + JSON.stringify(logObject)
  // } else {
  //   message = "object: " + encodeURIComponent(JSON.stringify(logObject))
  // }

  // if (screen) {
  //   console.log(message);
    
  // }
  

  logger({
    logLevel,
    action,
    element,
    message,
    logObject,
    screen: false,
    post
  })
  

}



//// basic logger function
/// Logs a message based on the specified log level and configuration.



export interface ILogger extends IUiLog {
  post?: boolean;
  screen?: boolean;
}

export default function logger({
  logLevel = "debug", 
  element,
  action,
  message,
  logObject,
  screen = true,
  post = true
}: ILogger) {

	getCallerInfo()
  const log: IUiLog = {
    logLevel: logLevel,
    element: element,
    action: action,
    message: message,
    logObject: logObject
  }


	const confLogLevel: LogLevels = Config.generalConfig.logLevel
	const dispatch = store.dispatch;


	const postLog = () => {
		const fullLogMessage = getLogString({element, action, message});
		if (screen){
			console.log(fullLogMessage);

		}

		if (post) {
			return dispatch(
			loggerApi.endpoints.postLog.initiate({
				log: log,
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
	else
		logArray.push("origin: " + getCallerInfo())

	if (action)
		logArray.push("action: " + action)

	if (message)
		logArray.push(message)

	return logArray.join(" | ")    
}



function getCallerInfo() : string | undefined {
	const err = new Error()

	if (!err.stack) return undefined
	const stackLines = err.stack.split('\n')
	const callerLine = stackLines[3] ?? stackLines[2];
  	if (!callerLine) return undefined;
  	return callerLine.trim();
}
