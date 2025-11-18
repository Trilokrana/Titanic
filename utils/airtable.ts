import airtable from "airtable";
import config from "@/utils/config";

const AirTable = airtable;

AirTable.configure({
  endpointUrl: "https://api.airtable.com",
  apiKey: config.airtableAccessToken,
});

export default AirTable;
