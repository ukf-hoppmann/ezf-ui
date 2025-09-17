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

    ////////////
    //// Logging
    postUiLog: "uilog",


    //// Misc 
    getBackendVersion: "version",

    ////////////////////
    //// patient manager
    // loadPatientList: "getPatientList",
    loadPatientListByParam: "_getPatientList",
    loadPatientCount: "_getTableRowCount",



    ////////////////////
    //// process manager


    // patientList by process
    getPatientListByProcess: '/_getViewByProcessId',
    getPatientListByProcessRowCount: '_getViewByProcessIdRowCount',


    // without patientId
    getTemplateProcessList: "getTemplateProcessList",
    // getProcessList: "_getProcessById",
    // getTemplateProcess: "getTemplat
    // eProcess",
    getProcessById: "_getProcessById",
    getFormByIdParam: "_getFormById",
    // getTemplateForm: "getTemplateForm",

    // // with patientId
    getProcessListByPatientId: "getProcessListByPatientId",

    // combined
    // getProcessById: "getProcessById",
    // getFormById: "getFormById",

    
    // save data
    persistProcessTemplate: "persistProcessTemplate",
    persistProcessForm: "persistProcessForm",
    persistPatient: "persistPatient",
}

ApiUrls.molgenDbBaseUrl = `${ApiUrls.baseUrl}:${ApiUrls.port}/${ApiUrls.baseUrlExtention}`;
