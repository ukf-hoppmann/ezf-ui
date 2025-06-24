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
    loadPatientList: "getPatientList",


    ////////////////////
    //// process manager

    // without patientId
    getTemplateProcessList: "getTemplateProcessList",
    getTemplateProcess: "getTemplateProcess",
    getTemplateForm: "getTemplateForm",

    // // with patientId
    getProcessListByPatientId: "getProcessListByPatientId",
    // getProcessByProcessValueId: "getProcessByProcessValueId",
    // getFormByProcessValueId: "getFormByProcessValueId",

    // combined
    getProcessById: "getProcessById",
    getFormById: "getFormById",

    
    // save data
    persistProcessForm: "persistProcessForm",
    persistPatient: "persistPatient",
}

ApiUrls.molgenDbBaseUrl = `${ApiUrls.baseUrl}:${ApiUrls.port}/${ApiUrls.baseUrlExtention}`;
