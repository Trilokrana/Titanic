import Axios from "@/utils/axios";
import { toGoogleSearchURL } from "./functions";
import config from "@/utils/config";

type SlackRegNotifDataType = {
  name: string;
  email: string;
  company: string;
  country: string;
};

export default async function SlackRegNotif({
  name,
  email,
  company,
  country,
}: SlackRegNotifDataType) {
  let resp = await Axios.post(
    config.slackRegistrationWebhookUrl,
    {
      blocks: [
        {
          type: "header",
          text: {
            type: "plain_text",
            text: "New Registration :rocket:",
            emoji: true,
          },
        },
        {
          type: "section",
          fields: [
            {
              type: "mrkdwn",
              text: `*Name:*\n${name}`,
            },
            {
              type: "mrkdwn",
              text: `*Email:*\n${email}`,
            },
          ],
        },
        {
          type: "section",
          fields: [
            {
              type: "mrkdwn",
              text: `*Company:*\n${company}`,
            },
            {
              type: "mrkdwn",
              text: `*Country:*\n${country}`,
            },
          ],
        },
        {
          type: "actions",
          elements: [
            {
              type: "button",
              text: {
                type: "plain_text",
                text: ":link:",
                emoji: true,
              },
              url: toGoogleSearchURL(`${name} ${email}`),
            },
            {
              type: "button",
              text: {
                type: "plain_text",
                text: "Open Customers",
                emoji: true,
              },
              url: "https://app.linkbroker.de/admin/customers",
            },
          ],
        },
      ],
    },
    {
      headers: {
        "Content-type": "application/json",
      },
    }
  );

  return resp.data;
}
