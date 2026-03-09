/**
 * This file sets up the Redux store for the application.
 * It combines multiple reducers including processManager, theme, 
 * patientManagerApi, and processManagerApi into a rootReducer.
 * The store is then configured with this rootReducer and middleware 
 * from patientManagerApi and processManagerApi.
 * The store, RootState, AppDispatch, and AppStore types are exported for use in the application.
 */


import { Action, combineReducers, configureStore, ThunkAction } from '@reduxjs/toolkit';

import themeSlice from './Styling/ThemeSlice';
import patientManagerSlice from './Api/PatientManager/PatientManagerSlice'

import authSlice from './Auth/AuthSlice';
import { authApi } from './Auth/AuthApi';

import userAlertSlice from './LoggingAndUserinteractions/UserAlertModalSlice'
import confirmationModalSlice from './LoggingAndUserinteractions/UserConfirmationModalSlice'

import { checkAuthMiddleware } from './Middleware/AuthorizationMiddleware';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { useStore } from 'react-redux';
import { miscApi } from './MiscAccess/MiscApi';
import { BaseMolgenApi } from './Api/BaseApis';

const rootReducer = combineReducers({
    patientManager: patientManagerSlice,
    theme: themeSlice,
    auth: authSlice,
    warnAndErrorMessage: userAlertSlice,
    confirmationMessage: confirmationModalSlice,
    
    // other reducers
    [BaseMolgenApi.reducerPath]: BaseMolgenApi.reducer,
    [authApi.reducerPath]: authApi.reducer,
    [miscApi.reducerPath]: miscApi.reducer,



});



const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) => 
        getDefaultMiddleware()
        .concat(BaseMolgenApi.middleware)
        .concat(authApi.middleware)
        .concat(miscApi.middleware)
        .concat(checkAuthMiddleware)
})



export default store;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;
export type AppThunk<ReturnType = void> = ThunkAction<ReturnType, RootState, unknown, Action<string>>;



// Selectors
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
export const useAppStore = useStore.withTypes<AppStore>()
export const useAppThunk = () => {
    const dispatch = useAppDispatch();
    return (thunk: AppThunk) => dispatch(thunk);
}