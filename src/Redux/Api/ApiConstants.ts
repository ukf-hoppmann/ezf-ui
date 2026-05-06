import Config from "../../General/Config/Config.ts.tmp";

export const ApiUrls = {
    baseUrl: Config.apiConfig.apiBaseUrl,
    baseUrlExtention: Config.apiConfig.apiBaseUrlExtention,
    port: Config.apiConfig.apiPort,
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
    getChildFormById: "getRecursiveFormById",
    

    // get process list by id
    getProcessListById: "getProcessListById",

    // save data
    persistUiLog: "persistLogFromUi",
    persistProcessTemplate: "persistProcessTemplate",
    persistProcessForm: "persistProcessForm",
    persistChildForm: "persistRecursiveProcessForm",
    persistPatient: "persistPatient",
}

ApiUrls.molgenDbBaseUrl = `${ApiUrls.baseUrl}:${ApiUrls.port}/${ApiUrls.baseUrlExtention}`;
