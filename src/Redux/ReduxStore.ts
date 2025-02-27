// import processTrackerSlice from './Slices/ProcessTracker/ProcessTracker';

import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { eazyApi } from './Api/EzApi';
import processManagerSlice from './Api/ProcessManager/ProcessManagerSlices';
import { processManagerApi } from './Api/ProcessManager/ProcessManagerApi';


const rootReducer = combineReducers({
    // processTracker: processTrackerSlice,
    processManager: processManagerSlice,
    
    // other reducers
    [eazyApi.reducerPath]: eazyApi.reducer,
    [processManagerApi.reducerPath]: processManagerApi.reducer,


});



const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) => 
        getDefaultMiddleware()
        .concat(eazyApi.middleware)
        .concat(processManagerApi.middleware)
})



export default store;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;