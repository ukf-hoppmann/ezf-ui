import { Middleware } from "redux";
import { setIsLoggedIn } from "../Login/AuthSlice";
import { middlewareBuilder } from "./middlewareBuilder";

export const checkAuthMiddleware: Middleware = middlewareBuilder({
    excludeEndpoints: ['getLoginUrl', 'getLogoutUrl', 'validateToken'],
    onAction(action, storeApi) {

        console.log(action);
        

        if (action.payload && action.payload.status && action.payload.status === 401) {
            console.log("Authorization Middleware: 401. Logout.");
            storeApi.dispatch(setIsLoggedIn(false));
        }

	if (action.payload && action.payload.status && action.payload.status === 407) {
            console.log("Authorization Middleware: 407. Logout.");
            storeApi.dispatch(setIsLoggedIn(false));
        }
        
    },
})
