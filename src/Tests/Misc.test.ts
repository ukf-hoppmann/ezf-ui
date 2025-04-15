import  getConfig, { loadConfig } from "../General/Config/config";


beforeAll(async () => {
    await loadConfig();

});
test("misc", () => {

    const config = getConfig()

    console.log(config);
    


    // logger.info("HI THERE")
    // logger.info(config.apiPort)
    // logger.debug("Hubble is great")
    // logger.info(config.logLevel)
})