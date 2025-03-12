// import processTrackerSlice from './Slices/ProcessTracker/ProcessTracker';

import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { patientManagerApi } from './PatientManager/PatientManagerApi';

import processManagerSlice from './ProcessManager/ProcessManagerSlices';
import { processManagerApi } from './ProcessManager/ProcessManagerApi';

import theme from './General/ThemeSlice';

const rootReducer = combineReducers({
    processManager: processManagerSlice,
    theme: theme,
    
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