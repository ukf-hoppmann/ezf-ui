export const ApiUrls = {
    port: "8000",
    apiKey: "1234",
    baseUrl: "http://127.0.0.1",
    molgenDbBaseUrl: "",

    // endpoints
    getTestEndpoint: "test", // GET
    loadPatientList: "getPatientList", // GET
    getProcessListById: "getProcessListByPiz", // GET
    
}

ApiUrls.molgenDbBaseUrl = `${ApiUrls.baseUrl}:${ApiUrls.port}`;