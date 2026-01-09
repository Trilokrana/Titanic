import { string } from "yup";
import { IFeedback } from "./feedback";

export type IOrder = {
  ID: string;
  CREATED_AT: string;
  CUSTOMER_ID: string;
  COMPANY: string;
  ADDRESS: string;
  PRODUCT: string;
  PRICE: number;
  AAD_PRICE: number;
  EK: number;
  EXTRAS_PRICE: number;
  VAT_ID: string;
  EMAIL: string;
  STATUS: string;
  NAME: string;
  PROJECT: string;
  TARGET_LINK: string;
  ANCHOR_TEXT: string;
  ARTICLE_HEADLINE: string;
  ARTICLE_KEYWORDS: string;
  INDEX: number;
  ORDER_BACKLINK: string;
  DUE_ON: string;
  ADDITIONAL_INFORMATION: string;
  IS_LINK_PACKAGE: boolean;
  IS_FORENLINK: boolean;
  IS_COMMUNITY_MENTIONS: boolean;
  IS_BRAND_MENTIONS: boolean;
  BACKLINKS_COUNT: number;
  customers?: {
    FNAME: string;
    LNAME: string;
    EMAIL: string;
  };
  FEEDBACK?: IFeedback;
  DETAILS: IOrderDetail[];
  DETAIL_ID?: string;
  PACKAGE?: string;
  FILES?: string[];
  FULFILLED_AT?: string;
  START_DATE?: string;
  PR_PRODUCT_ID?: string;
  ORDER_DETAILS?: IOrderDetail[];
};

export type IOrderDetail = {
  ID: string;
  PROJECT: string;
  TARGET_LINK: string;
  ANCHOR_TEXT: string;
  ARTICLE_HEADLINE: string;
  ADDITIONAL_INFORMATION: string;
  ORDER_BACKLINK: string;
  STATUS: string;
  KEY_MESSAGES: string;
};

export type IFulfillment = {
  ID: string;
  CREATED_AT: string;
  ORDER_ID: string;
  DETAIL_ID: string;
  CUSTOMER_ID: string;
  LINK_TYPE: string;
  TARGET_LINK: string;
  ANCHOR_TEXT: string;
  ARTICLE_HEADLINE: string;
  ADDITIONAL_INFORMATION: string;
  PROJECT: string;
  ORDER_BACKLINK: string;
  STATUS: string;
  FILES: string[];
  FULFILLED_AT: string;
  DUE_ON: string;
  PRICE: number;
  EXTRAS_PRICE: number;
  AAD_PRICE: number;
  IS_FORENLINK: boolean;
  IS_LINK_PACKAGE: boolean;
  IS_COMMUNITY_MENTIONS: boolean;
  IS_BRAND_MENTIONS: boolean;
  INDEX: number;
  BACKLINKS_COUNT: number;
  PRODUCT: string;
  PACKAGE: string;
  START_DATE: string;
  FNAME: string;
  LNAME: string;
  EMAIL: string;
  LANGUAGE: string;
  LIVE_PRICE?: number;
  PUBLISHER_EMAIL: string;
  PUBLISHER_REQUIREMENTS: string;
  EK: number;
  ORDER_EK: number;
  BOUGHT_PRODUCT_PREVIOUSLY: boolean;
  EXTENDED_CONTENT: boolean;
  TEXT_APPROVAL: boolean;
  TEXT_APPROVAL_LINK: string;
  TEXT_APPROVED: boolean;
  TEXT_APPROVED_AT: string;
  PUBLISHER_REJECTED: boolean;
  PUBLISHER_REJECTED_AT: string;
  ALTERNATIVES_LINKFINDER_AT: string;
  ALTERNATIVE_REASON: string;
  NEED_ALTERNATIVE: boolean;
  ALTERNATIVES_LINKFINDER_ID: string;
  ALTERNATIVE_SELECTED: boolean;
  ALTERNATIVE_SELECTED_FOR: string;
  ALTERNATIVE_SELECTED_AT: string;
  PRODUCT_NOTE_GERMAN: string[];
  PRODUCT_NOTE_ENGLISH: string[];
  PR_PRODUCT_ID?: string;
  EXPLICIT_CONTENT?: boolean;
  LIVE_EXPLICIT_PRICE?: number;
  KEY_MESSAGES?: string;
  PRODUCT_SERVICE?: string;
  TARGET_AUDIENCE?: string;
};

export type IOrderFulfillments = {
  TARGET_LINK: string;
  ANCHOR_TEXT: string;
  ARTICLE_HEADLINE: string;
  ADDITIONAL_INFORMATION: string;
  PROJECT: string;
  ORDER_BACKLINK: string;
  STATUS: string;
  FILES: string[];
  FULFILLED_AT: Date;
  START_DATE: Date;
  FULFILLMENT_ID: string;
  CUSTOMIZED_AT: Date;
  CANCELLED_AT: Date;
  DUE_ON: string;
  KEY_MESSAGES: string;
  PRODUCT_SERVICE: string;
  TARGET_AUDIENCE: string;
};

export type IOrderFeedback = {
  FEEDBACK_ID: string;
  REVIEW: string;
  RATING: number;
  CREATED_AT: string;
};

export type IAlternative = {
  ALTERNATIVE_PRODUCT: string;
  ALTERNATIVE_DESCRIPTION: string;
};

export type IPrProduct = {
  HOMEPAGE_FEATURED?: boolean;
};

export type IOrderDetails = {
  ID: string;
  ORDER_ID: string;
  PRODUCT: string;
  LINK_TYPE: string;
  PACKAGE: string;
  CREATED_AT: Date;
  EXTENDED_CONTENT: boolean;
  EXPLICIT_CONTENT: boolean;
  TEXT_APPROVAL: boolean;
  TEXT_APPROVAL_LINK: string;
  TEXT_APPROVED: boolean;
  PRICE: number;
  EXTRAS_PRICE: number;
  BACKLINKS_COUNT: number;
  SESSION_ID: string;
  PAYMENT_ID?: string;
  COMMON_STATUS: string;
  IS_FORENLINK: boolean;
  IS_LINK_PACKAGE: boolean;
  IS_COMMUNITY_MENTIONS: boolean;
  IS_BRAND_MENTIONS: boolean;
  FULFILLMENTS: IOrderFulfillments[];
  FEEDBACK?: IOrderFeedback;
  TEXT_APPROVED_AT: string;
  PUBLISHER_REJECTED_AT: string;
  ALTERNATIVES_LINKFINDER_AT: string;
  ALTERNATIVE_REASON: string;
  NEED_ALTERNATIVE: boolean;
  ALTERNATIVES_LINKFINDER_ID: string;
  ALTERNATIVE_SELECTED: boolean;
  ALTERNATIVE_SELECTED_FOR: string;
  ALTERNATIVE_SELECTED_AT: string;
  PUBLISHER_REJECTED: boolean;
  PR_PRODUCT_ID?: string;
  PR_IMPRESSIONS?: number;
  PR_PRODUCT?: IPrProduct;
  CANCEL_REASON?: string;
  CANCEL_MESSAGE?: string;
};

export type IOrdersList = Array<{
  ID: string; // Assuming ID is a string
  PROJECT: string; // Assuming PROJECT can be null
  COMMON_STATUS: string;
  CREATED_AT: string; // formatted as 'DD.MM.YYYY'
  PRICE: number;
  EXTRAS_PRICE: number;
  PRODUCT: string;
  PACKAGE: string;
  BACKLINKS_COUNT: number;
  TEXT_APPROVAL: boolean;
  TEXT_APPROVAL_LINK: string;
  TEXT_APPROVED: boolean;
  PUBLISHER_REJECTED: boolean;
  AWAITING_CONTENT_APPROVAL: boolean;
  ALTERNATIVE_SELECTED: boolean;
  LAST_ORDER_ACTIVITY_TYPE?: string;
  LAST_ORDER_ACTIVITY_STATUS?: string;
}>;

export type IActivityLog = {
  ID: string;
  CREATED_AT: Date;
  ORDER_ID: string;
  PRODUCT: string;
  ACTIVITY_TYPE: string;
  ACTIVITY_STATUS: string;
  ACTIVITY_REASON: string;
  SEEN: boolean;
};

export type GetOrdersReturn = {
  COMMON_STATUS: string;
  ID: string;
  CREATED_AT: string;
  PRICE: number;
  EXTRAS_PRICE: number;
  PRODUCT: string;
  PACKAGE: string;
  BACKLINKS_COUNT: number;
  PROJECT: string;
  IS_FORENLINK: boolean;
  IS_LINK_PACKAGE: boolean;
  IS_COMMUNITY_MENTIONS: boolean;
  IS_BRAND_MENTIONS: boolean;
  EXTENDED_CONTENT: boolean;
  TEXT_APPROVAL: boolean;
  TEXT_APPROVAL_LINK: string;
  TEXT_APPROVED: boolean;
  PUBLISHER_REJECTED: boolean;
  ALTERNATIVE_SELECTED: boolean;
  LAST_ORDER_ACTIVITY_TYPE: string;
  LAST_ORDER_ACTIVITY_STATUS: string;
  IS_DISAVOW: boolean;
  IS_PRESS_RELEASE: boolean;
  AWAITING_CONTENT_APPROVAL: boolean;
  EXPLICIT_CONTENT: boolean;
  OT_PRODUCT_NAME: string;
  PAYMENT_ID: string;
};
