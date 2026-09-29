import { getConfig } from "../../General/Config/Config";


const config = getConfig();

export const ApiUrls = {
    baseUrl: config.api.baseUrl,
    baseUrlExtention: config.api.baseUrlExtension,
    port: config.api.port,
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


if (config.api.port !== null) {
    ApiUrls.molgenDbBaseUrl = `${ApiUrls.baseUrl}:${ApiUrls.port}/${ApiUrls.baseUrlExtention}`;
} else {
    ApiUrls.molgenDbBaseUrl = `${ApiUrls.baseUrl}/${ApiUrls.baseUrlExtention}`;
}