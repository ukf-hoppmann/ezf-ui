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

import authSlice from './Login/AuthSlice';
import { authApi } from './Login/AuthApi';

import warnAnderrorMessageSlice from './LoggingAndUserinteractions/UserAlertSlice'

import { checkAuthMiddleware } from './Middleware/AuthorizationMiddleware';

const rootReducer = combineReducers({
    patientManager: patientManagerSlice,
    theme: themeSlice,
    auth: authSlice,
    warnAndErrorMessage: warnAnderrorMessageSlice,
    
    // other reducers
    [patientManagerApi.reducerPath]: patientManagerApi.reducer,
    [authApi.reducerPath]: authApi.reducer,



});



const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) => 
        getDefaultMiddleware()
        .concat(patientManagerApi.middleware)
        .concat(authApi.middleware)
        .concat(checkAuthMiddleware)
})



export default store;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;