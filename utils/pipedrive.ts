const pipedrive = require("piperdrive");
import config from "@/utils/config";

const PipeDrive = new pipedrive.ApiClient();

let apiToken = PipeDrive.authentications.api_key;
apiToken.apiKey = config.pipedriveApiKey;

export default PipeDrive;
