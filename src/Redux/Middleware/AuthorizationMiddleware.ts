import { Middleware } from "redux";
import { setIsLoggedIn } from "../Login/AuthSlice";
import { middlewareBuilder } from "./middlewareBuilder";


export const checkAuthMiddleware: Middleware = middlewareBuilder({
    excludeEndpoints: ['getLoginUrl', 'getLogoutUrl', 'validateToken'],
    onAction(action, storeApi) {

        const status = action?.meta?.baseQueryMeta?.response?.status
        if ([401, 407].includes(status)) {
            console.log("Authorization Middleware: " + status + ". Logout.");
            storeApi.dispatch(setIsLoggedIn(false));
        }
    },
})
