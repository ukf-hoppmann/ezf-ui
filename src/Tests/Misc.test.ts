import config from "../General/Config/config"
import logger from "../General/Logging/logger"


test("first", () => {


    logger.info("HI THERE")
    logger.info(config.apiPort)
    logger.debug("Hubble is great")
    logger.info(config.logLevel)
})