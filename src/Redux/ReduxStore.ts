/**
 * This file sets up the Redux store for the application.
 * It combines multiple reducers including processManager, theme, 
 * patientManagerApi, and processManagerApi into a rootReducer.
 * The store is then configured with this rootReducer and middleware 
 * from patientManagerApi and processManagerApi.
 * The store, RootState, AppDispatch, and AppStore types are exported for use in the application.
 */


import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { patientManagerApi } from './PatientManager/PatientManagerApi';

import themeSlice from './Styling/ThemeSlice';
import patientManagerSlice from './PatientManager/PatientManagerSlice'

import loginSlice from './Login/LoginSlice';
import { loginApi } from './Login/LoginApi';
import { authorizationMiddleware } from './Middleware/AuthorizationMiddleware';

const rootReducer = combineReducers({
    patientManager: patientManagerSlice,
    theme: themeSlice,
    login: loginSlice,
    
    // other reducers
    [patientManagerApi.reducerPath]: patientManagerApi.reducer,
    [loginApi.reducerPath]: loginApi.reducer,



});



const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) => 
        getDefaultMiddleware()
        .concat(patientManagerApi.middleware)
        .concat(loginApi.middleware)
        // .concat(authorizationMiddleware)
})



export default store;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;