import { Middleware } from "redux";
import { setIsLoggedIn } from "../Login/AuthSlice";
import { middlewareBuilder } from "./middlewareBuilder";

export const authorizationMiddleware: Middleware = middlewareBuilder({
    excludeEndpoints: ['getLoginUrl', 'getLogoutUrl', 'validateToken'],
    onAction(action, storeApi) {


        if (action.payload && action.payload.status && action.payload.status === 401) {
            console.log("Authorization Middleware: 401");
            storeApi.dispatch(setIsLoggedIn(false));
        }
        
    },
})