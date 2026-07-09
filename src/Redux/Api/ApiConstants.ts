import { getConfig } from "../../General/Config/Config";


const config = getConfig();


export const ApiUrls = {
    baseUrl: config.api.baseUrl,
    baseUrlExtention: config.api.baseUrlExtension,
    port: config.api.port,
    // baseUrl: Config.apiConfig.apiBaseUrl,
    // baseUrlExtention: Config.apiConfig.apiBaseUrlExtention,
    // port: Config.apiConfig.apiPort,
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

    /////////
    //// Misc

    getBackendVersion: "version",


    ////////////////////
    //// Patient endpoints

    loadPatientListByParam: "getPatientList",
    loadPatientCount: "getTableRowCount",

    // patient list by process
    getPatientListByProcess: 'getViewByProcessId',
    getPatientListByProcessRowCount: 'getViewByProcessIdRowCount',

    // patient table
    getPatientViewByFilterJson: "getPatientList",
    getPatientViewByFilterJsonCount: "getTableRowCount",

    // persist patient
    persistPatient: "persistPatient",


    ////////////////////
    //// Process endpoints

    // process list
    getProcessListById: "getProcessListById",

    // process
    getProcessById: "getProcessById",

    // process table
    getProcessViewByFilterJsonCount: "getViewByProcessIdRowCount",
    getProcessViewByFilterJson: "getViewByProcessId",

    // persist process data
    persistProcessTemplate: "persistProcessTemplate",
    persistProcessForm: "persistProcessForm",

    // logging
    persistUiLog: "persistLogFromUi",


    ////////////////////
    //// Form endpoints

    getFormByIdParam: "getFormById",
    getChildFormById: "getRecursiveFormById",

    // persist form data
    persistChildForm: "persistRecursiveProcessForm",

    ////////////////////
    //// Field endpoints
    getFieldExtension: "getFieldExtension",
}

// ApiUrls.molgenDbBaseUrl = `${ApiUrls.baseUrl}:${ApiUrls.port}/${ApiUrls.baseUrlExtention}`;
ApiUrls.molgenDbBaseUrl = `${ApiUrls.baseUrl}/${ApiUrls.baseUrlExtention}`;