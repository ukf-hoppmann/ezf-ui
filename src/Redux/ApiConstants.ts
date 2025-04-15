import config from "../General/Config/config";

export const ApiUrls = {
    port: "8000",
    apiKey: "1234",
    baseUrl: "http://127.0.0.1",
    molgenDbBaseUrl: "",

    ///////////////////////////
    //////// endpoints ////////
    ///////////////////////////

    ////////////////////
    //// patient manager
    loadPatientList: "getPatientList",


    ////////////////////
    //// process manager

    // without patientId
    getTemplateProcessList: "getTemplateProcessList",
    getTemplateProcess: "getTemplateProcess",
    getTemplateForm: "getTemplateForm",

    // with patientId
    getProcessListByPatientId: "getProcessListByPatientId",
    getProcessByProcessId: "getProcessByProcessId",
    getFormByPatientId: "getFormByPatientId",

    
    // save data
    persistProcessForm: "persistProcessForm"
}

ApiUrls.molgenDbBaseUrl = `${ApiUrls.baseUrl}:${ApiUrls.port}`;