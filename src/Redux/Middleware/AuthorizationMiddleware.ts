import { Middleware } from "redux";
import { setIsLoggedIn } from "../Login/AuthSlice";


/**
 * Middleware that checks authorization for API requests.
 *
 * This middleware intercepts actions dispatched to check for authorization errors.
 * It skips specific endpoints such as 'getLoginUrl', 'getLogoutUrl', and 'validateToken'.
 * If an action's response status is 401 or 407, it logs out the user by dispatching setIsLoggedIn(false).
 *
 * @param storeApi - The Redux store API.
 * @returns A middleware function that handles an action.
 */


export const checkAuthMiddleware: Middleware = storeApi => next => (action: any) => {
    
    // Skip checking if the endpoint should be excluded.
    const endpointName = action.meta?.arg?.endpointName;
    if (!endpointName || ['getLoginUrl', 'getLogoutUrl', 'validateToken'].includes(endpointName)) {
        return next(action);
    }

    console.log(action);


    // Check response status for authorization errors.
    const status = action?.meta?.baseQueryMeta?.response?.status;
    if ([401, 407].includes(status)) {
        console.log("Authorization Middleware: " + status + ". Logout.");
        storeApi.dispatch(setIsLoggedIn(false));
    }

    return next(action);
};

