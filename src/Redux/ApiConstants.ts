export const ApiUrls = {
    port: "8000",
    apiKey: "1234",
    baseUrl: "http://127.0.0.1",
    molgenDbBaseUrl: "",

    ///////////////////////////
    //////// endpoints ////////
    ///////////////////////////

    getTestEndpoint: "test", // GET

    // patient manager
    loadPatientList: "getPatientList", // GET


    // process manager
    getProcessListByPatientId: "getProcessListByPatientId", // GET
    getFormListByProcessId: "getFormListByProcessId",
    getFieldListByFormId: "getFieldListByFormId",
    getProcessTemplateList: "getProcessTemplateList",
    persistProcessForm: "persistProcessForm"
    
}

ApiUrls.molgenDbBaseUrl = `${ApiUrls.baseUrl}:${ApiUrls.port}`;
