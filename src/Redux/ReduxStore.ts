/**
 * This file sets up the Redux store for the application.
 * It combines multiple reducers including processManager, theme, 
 * patientManagerApi, and processManagerApi into a rootReducer.
 * The store is then configured with this rootReducer and middleware 
 * from patientManagerApi and processManagerApi.
 * The store, RootState, AppDispatch, and AppStore types are exported for use in the application.
 */


import { combineReducers, configureStore } from '@reduxjs/toolkit';

import themeSlice from './Styling/ThemeSlice';
import patientManagerSlice from './PatientManager/PatientManagerSlice'

import authSlice from './Login/AuthSlice';
import { authApi } from './Login/AuthApi';

import userAlertSlice from './LoggingAndUserinteractions/UserAlertSlice'

import { checkAuthMiddleware } from './Middleware/AuthorizationMiddleware';
import { baseMolgenApi } from './BaseApis';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { useStore } from 'react-redux';

const rootReducer = combineReducers({
    patientManager: patientManagerSlice,
    theme: themeSlice,
    auth: authSlice,
    warnAndErrorMessage: userAlertSlice,
    
    // other reducers
    [baseMolgenApi.reducerPath]: baseMolgenApi.reducer,
    [authApi.reducerPath]: authApi.reducer,



});



const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) => 
        getDefaultMiddleware()
        .concat(baseMolgenApi.middleware)
        .concat(authApi.middleware)
        .concat(checkAuthMiddleware)
})



export default store;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;



// Selectors
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
export const useAppStore = useStore.withTypes<AppStore>()