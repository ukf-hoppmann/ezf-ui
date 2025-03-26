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

// import processManagerSlice from './ProcessManager/ProcessManagerSlices';
import { processManagerApi } from './ProcessManager/ProcessManagerApi';

import themeSlice from './General/ThemeSlice';
import patientManagerSlice from './PatientManager/PatientManagerSlice'

const rootReducer = combineReducers({
    // processManager: processManagerSlice,
    patientManager: patientManagerSlice,
    theme: themeSlice,
    
    // other reducers
    [patientManagerApi.reducerPath]: patientManagerApi.reducer,
    [processManagerApi.reducerPath]: processManagerApi.reducer,


});



const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) => 
        getDefaultMiddleware()
        .concat(patientManagerApi.middleware)
        .concat(processManagerApi.middleware)
})



export default store;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;