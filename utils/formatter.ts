// @ts-nocheck
import {
  IAsanaIds,
  IDisavowAsanaIds,
  IPressReleaseAsanaIds,
} from "@/data/asana-ids";
import { IDisavowOrder } from "@/types/disavow";
import { IFulfillment } from "@/types/order";
import { IPressReleaseOrder } from "@/types/press-release";
import config from "@/utils/config";
import moment from "moment";

export const formatDisavowAsanaTaskData = (
  order: IDisavowOrder,
  IDS: IDisavowAsanaIds
) => {
  let data = {};

  data[IDS.custom_fields.OrderId.gid] = order.ID;
  data[IDS.custom_fields.Domain.gid] = order.DOMAIN;
  data[IDS.custom_fields.RD_Link.gid] = order.RD_LINK;
  data[IDS.custom_fields.Notes.gid] = order.ADDITIONAL_INFORMATION;
  data[IDS.custom_fields.Delivery.gid] =
    IDS.custom_fields.Delivery.enum_options.InProgress;

  return data;
};

export const formatressReleaseAsanaTaskData = (
  order: IPressReleaseOrder,
  IDS: IPressReleaseAsanaIds
) => {
  let data = {};

  data[IDS.custom_fields.OrderId.gid] = order.ID;

  return data;
};

export const formatCommunityMentionsAsanaTaskData = (
  order: IFulfillment,
  IDS: IAsanaIds
) => {
  let data = {};

  data[IDS.custom_fields.Linkziel.gid] = order.TARGET_LINK;
  data[IDS.custom_fields["Brand Name"].gid] = order.ANCHOR_TEXT;

  //Ausliefern

  data[IDS.custom_fields["Fulfillment ID"].gid] = order.ID;

  if (order.BOUGHT_PRODUCT_PREVIOUSLY) {
    data[IDS.custom_fields["Previously Bought"].gid] =
      IDS.custom_fields["Previously Bought"].enum_options["Previously Bought"];
  }

  data[IDS.custom_fields["USPs/Key Messages"].gid] = order.KEY_MESSAGES;
  data[IDS.custom_fields["Topic/Thema"].gid] = order.ARTICLE_HEADLINE;
  data[IDS.custom_fields["Comment"].gid] = order.ADDITIONAL_INFORMATION;

  return data;
};

export const formatBrandMentionsAsanaTaskData = (
  order: IFulfillment,
  IDS: IAsanaIds
) => {
  let data = {};

  data[IDS.custom_fields["Brand Name"].gid] = order.ANCHOR_TEXT;
  data[IDS.custom_fields.Linkziel.gid] = order.TARGET_LINK;
  data[IDS.custom_fields["USPs/Key Messages"].gid] = order.KEY_MESSAGES;
  data[IDS.custom_fields["Thema"].gid] = order.ARTICLE_HEADLINE;
  data[IDS.custom_fields["Target Audience"].gid] = order.TARGET_AUDIENCE;
  data[IDS.custom_fields["Anmerkung"].gid] = order.ADDITIONAL_INFORMATION;
  data[IDS.custom_fields["Verkaufspreis"].gid] = +(
    Number(order.PRICE) / Number(order.BACKLINKS_COUNT)
  ).toFixed(2);
  data[IDS.custom_fields["AAD Price"].gid] = +(
    Number(order.AAD_PRICE) / Number(order.BACKLINKS_COUNT)
  ).toFixed(2);
  data[IDS.custom_fields["E-Mail Kunde"].gid] = order.EMAIL;
  data[IDS.custom_fields["Order ID"].gid] = order.ORDER_ID;
  data[IDS.custom_fields["Fulfillment ID"].gid] = order.ID;
  data[IDS.custom_fields["Produkt/Service"].gid] = order.PRODUCT_SERVICE;

  return data;
};

export const formatAsanaTaskData = (
  order: IFulfillment,
  IDS: IAsanaIds,
  isForenlink = false
) => {
  let data = {};

  data[IDS.custom_fields.Linkziel.gid] = order.TARGET_LINK;
  data[IDS.custom_fields.Ankertext.gid] = order.ANCHOR_TEXT;
  data[IDS.custom_fields["Fulfillment ID"].gid] = order.ID;

  if (order.BOUGHT_PRODUCT_PREVIOUSLY && isForenlink) {
    data[IDS.custom_fields["Previously Bought"].gid] =
      IDS.custom_fields["Previously Bought"].enum_options["Previously Bought"];
  }

  if (isForenlink) {
    return data;
  }

  data[IDS.custom_fields.Thema.gid] = order.ARTICLE_HEADLINE;
  data[IDS.custom_fields.Anmerkung.gid] = order.ADDITIONAL_INFORMATION;
  data[IDS.custom_fields.Publisher.gid] = order.PRODUCT;
  if (order.PRODUCT?.length) {
    data[IDS.custom_fields["Product Page"].gid] = `${
      config.host
    }/admin/products/${encodeURIComponent(order.PRODUCT)}`;
  }
  data[IDS.custom_fields.Produkt.gid] =
    IDS.custom_fields.Produkt.enum_options[
      order.IS_LINK_PACKAGE ? "Linkpaket" : "Contentlink"
    ];
  data[IDS.custom_fields.Einkaufspreis.gid] = order.EK;
  if (!order.IS_FORENLINK) {
    if (order.IS_LINK_PACKAGE) {
      data[IDS.custom_fields.Verkaufspreis.gid] = +(
        order.PRICE / order.BACKLINKS_COUNT
      )?.toFixed(2);
      data[IDS.custom_fields["AAD Price"].gid] = +(
        order.AAD_PRICE / order.BACKLINKS_COUNT
      )?.toFixed(2);
    } else {
      data[IDS.custom_fields.Verkaufspreis.gid] =
        order.PRICE + (order?.EXTRAS_PRICE ?? 0);
      data[IDS.custom_fields["AAD Price"].gid] = order.AAD_PRICE;
    }
  }
  data[IDS.custom_fields["E-Mail Kunde"].gid] = order.EMAIL;
  data[IDS.custom_fields["Order ID"].gid] = order?.ORDER_ID;
  data[IDS.custom_fields["E-Mail Publisher"].gid] = order.PUBLISHER_EMAIL;

  if (order?.DUE_ON?.includes(".-")) {
    data[IDS.custom_fields.Veröffentlichungsdatum.gid] = order.DUE_ON;
  } else {
    data[IDS.custom_fields.Veröffentlichungsdatum.gid] = "Sofort";
  }

  if (order?.FILES?.length) {
    data[IDS.custom_fields["Kunde Content"].gid] =
      IDS.custom_fields["Kunde Content"].enum_options.KContent;
  }

  if (order.BOUGHT_PRODUCT_PREVIOUSLY) {
    data[IDS.custom_fields["Wiederholte Buchung"].gid] =
      IDS.custom_fields["Wiederholte Buchung"].enum_options.Ja;
  }

  if (order.EXPLICIT_CONTENT) {
    data[IDS.custom_fields.Explicit.gid] =
      IDS.custom_fields.Explicit.enum_options.Explicit;
  }

  if (order.IS_PRIME) {
    data[IDS.custom_fields.Prime.gid] =
      IDS.custom_fields.Prime.enum_options.Prime;
  }

  if (!!order.LINK_TYPE) {
    if (!!IDS.custom_fields.Linktype.enum_options?.[order.LINK_TYPE]) {
      data[IDS.custom_fields.Linktype.gid] =
        IDS.custom_fields.Linktype.enum_options?.[order.LINK_TYPE];
    }
  }

  return data;
};
