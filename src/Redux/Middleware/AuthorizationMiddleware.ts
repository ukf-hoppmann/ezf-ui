import { Middleware, MiddlewareAPI } from "redux";
import { setIsLoggedIn } from "../Login/LoginSlice";

export const authorizationMiddleware: Middleware = (api: MiddlewareAPI) => (next: any) => (action: any) => {
    
    const dispatch = api.dispatch
    // console.log("Authorization Middleware");
    // console.log(api);
    // console.log(next);
    if(action.payload && action.payload.status) {
        console.log("Action Payload Status:");
        console.log(action.payload.status);
        api.dispatch(setIsLoggedIn(false));
    } else {
        // api.dispatch(setIsLoggedIn(true));
    }
    
    
    // // Check if the action is a login action
    // if (action.type === 'login/setIsLoggedIn') {
    //     const isLoggedIn = action.payload;

    //     // If the user is logged in, set the authorization header
    //     if (isLoggedIn) {
    //         const token = store.getState().login.loginUrl; // Assuming you have a token in your state
    //         localStorage.setItem('token', token);
    //         next({
    //             type: 'login/setLoginUrl',
    //             payload: token,
    //         });
    //     } else {
    //         // If the user is logged out, remove the authorization header
    //         localStorage.removeItem('token');
    //     }
    // }

    // return next(action);
}