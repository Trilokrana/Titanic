import mailgun from "mailgun-js";
import config from "@/utils/config";

const MailGun = mailgun({
  publicApiKey: config.mailgunPublicApiKey,
  apiKey: config.mailgunApiKey,
  domain: config.mailgunDomain,
  host: config.mailgunHost,
});

export default MailGun;
