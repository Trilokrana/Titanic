import { LinkPackages } from "@/data/link-packages";
import { ICart } from "@/types/cart";
import { ApiKeySession, EventCreateQueryV2, EventsApi } from "klaviyo-api";
import config from "./config";

export const KlaviyoSession = new ApiKeySession(config.klaviyoAdminKey);

export const KlaviyoEvent = async (
  event: string,
  email: string,
  properties: object
) => {
  const eventsApi = new EventsApi(KlaviyoSession);

  try {
    const eventPayload: EventCreateQueryV2 = {
      data: {
        type: "event",
        attributes: {
          metric: {
            data: {
              type: "metric",
              attributes: {
                name: event,
              },
            },
          },
          profile: {
            data: {
              type: "profile",
              attributes: {
                email: email,
              },
            },
          },
          properties: properties,
          time: new Date(), // Unix timestamp
        },
      },
    };

    const response = await eventsApi.createEvent(eventPayload);
  } catch (error) {
    // @ts-ignore
    console.error("Error creating event:", error?.response?.data);
  }
};

export const KlaviyoCartEvent = async (
  event: string,
  email: string,
  cart: ICart,
  additionalProperties?: object
) => {
  const eventsApi = new EventsApi(KlaviyoSession);

  try {
    const eventPayload: EventCreateQueryV2 = {
      data: {
        type: "event",
        attributes: {
          metric: {
            data: {
              type: "metric",
              attributes: {
                name: event,
              },
            },
          },
          profile: {
            data: {
              type: "profile",
              attributes: {
                email: email,
              },
            },
          },
          properties: {
            type: "CONTENTLINKS",
            $value: cart.TOTAL,
            itemsCount: cart.ITEMS_COUNT,
            balanceDeduction: cart.BALANCE_DEDUCTION,
            balanceUsed: cart.USE_BALANCE,
            $items: cart.ITEMS.map((item) => ({
              Price: item.PRICE + item.EXTRAS_PRICE,
              ProductID: item.PRODUCT_ID,
              ProductName: item.PRODUCT,
              TextApproval: item.TEXT_APPROVAL,
              ExtendedContent: item.EXTENDED_CONTENT,
              ExplicitContent: item.EXPLICIT_CONTENT,
              ExtrasPrice: item.EXTRAS_PRICE,
            })),
            ...additionalProperties,
          },
          time: new Date(), // Unix timestamp
        },
      },
    };

    const response = await eventsApi.createEvent(eventPayload);
  } catch (error) {
    console.error("Error creating event:", error);
  }
};

export const KlaviyoLinkPackageEvent = async (
  event: string,
  email: string,
  link_package: string
) => {
  let pkg = LinkPackages.find((i) => i.key === link_package);

  const eventsApi = new EventsApi(KlaviyoSession);

  try {
    const eventPayload: EventCreateQueryV2 = {
      data: {
        type: "event",
        attributes: {
          metric: {
            data: {
              type: "metric",
              attributes: {
                name: event,
              },
            },
          },
          profile: {
            data: {
              type: "profile",
              attributes: {
                email: email,
              },
            },
          },
          properties: {
            type: "LINK_PACKAGE",
            $value: pkg?.price,
            $items: [
              {
                Price: pkg?.price,
                ProductID: pkg?.key,
                ProductName: `${pkg?.name} (${pkg?.backlinks_count} Backlinks)`,
                BacklinksCount: pkg?.backlinks_count,
              },
            ],
          },
          time: new Date(), // Unix timestamp
        },
      },
    };

    const response = await eventsApi.createEvent(eventPayload);
    console.log("Event created successfully!");
  } catch (error) {
    console.error("Error creating event:", error);
  }
};
