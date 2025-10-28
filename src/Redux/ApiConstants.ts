import getConfig from "../General/Config/config";


const config =  getConfig()


export const ApiUrls = {
    baseUrl: config.apiBaseUrl,
    baseUrlExtention: config.apiBaseUrlExtention,
    port: config.apiPort,
    // apiKey: "1234",
    molgenDbBaseUrl: "",

    ///////////////////////////
    //////// endpoints ////////
    ///////////////////////////

    //////////
    //// Login
    getLoginUrl: "getLoginUrl",
    getLogoutUrl: "getLogoutUrl",
    getLogout: "getlogout",

    //// Misc 
    getBackendVersion: "version",

    ////////////////////
    //// patient manager
    loadPatientListByParam: "getPatientList",
    loadPatientCount: "getTableRowCount",

    //////////////////
    //// TEST --- table filter json TODO: change to productive endpoint url
    //// process table
    getViewByFilterJsonCount: "getViewByProcessIdRowCountTest",
    getViewByFilterJson: "getViewByProcessIdTest",
    //// patient table
    getPatientViewByFilterJson: "getPatientListTest",
    getPatientViewByFilterJsonCount: "getTableRowCountTest",

    ////////////////////
    //// process manager

    // patientList by process
    getPatientListByProcess: 'getViewByProcessId',
    getPatientListByProcessRowCount: 'getViewByProcessIdRowCount',

    // get process elements
    getProcessById: "getProcessById",
    getFormByIdParam: "getFormById",

    // get process list by id
    getProcessListById: "getProcessListById",

    // save data
    persistUiLog: "persistLogFromUi",
    persistProcessTemplate: "persistProcessTemplate",
    persistProcessForm: "persistProcessForm",
    persistPatient: "persistPatient",
}

ApiUrls.molgenDbBaseUrl = `${ApiUrls.baseUrl}:${ApiUrls.port}/${ApiUrls.baseUrlExtention}`;
