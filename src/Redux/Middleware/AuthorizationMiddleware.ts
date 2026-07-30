import { Middleware } from "redux";
import { getRouteList, routeInformations } from "../../Views/Basics/Navigation/Routes";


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

const loginPath = "/" + routeInformations.loginView.path

export const checkAuthMiddleware: Middleware = () => next => (action: any) => {
    
    const endpointName = action.meta?.arg?.endpointName

    if (
        !endpointName ||
        ["getLoginUrl", "getLogoutUrl", "validateToken"].includes(endpointName)
    ) {
        return next(action)
    }

    const status = action?.meta?.baseQueryMeta?.response?.status

    if (
        [401, 407].includes(status) &&
        window.location.pathname !== loginPath
    ) {
        window.location.replace(loginPath)
    }

    return next(action)
};

