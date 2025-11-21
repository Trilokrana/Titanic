export type IContentSubscription = {
  ID: string;
  CREATED_AT: string;
  CUSTOMER_ID?: string;
  PRICE: number;
  PLAN: string;
  EXTRAS_PRICE: number;
  TEXTS_PER_MONTH?: number;
  CMS_UPLOAD: boolean;
  INFOGRAPHIC_CREATION: boolean;
  STATUS: string;
  STRIPE_SUB_ID?: string;
  START_DATE?: string;
  NEXT_INVOICE?: string | null;
};

export type IContentSubscriptionFulfillments = {
  ID: string;
  CREATED_AT: string;
  CUSTOMER_ID: string;
  SUBSCRIPTION_ID: string;
  KEYWORDS: string;
  NOTES: string;
  DOC_LINK: string;
  STATUS: string;
};

export type IContentSubscriptionPayment = {
  ID: string;
  CREATED_AT: string;
  CUSTOMER_ID?: string | null;
  SUB_ID?: string | null;
  STRIPE_SUB_ID?: string | null;
  SESSION_ID?: string | null;
  TOTAL?: number | null;
  SUBTOTAL?: number | null;
  DISCOUNT?: number | null;
  TAX_PERCENTAGE?: number | null;
  TAX_AMOUNT?: number | null;
  PAYMENT_FEE?: number | null;
  PAYMENT_FEE_PERCENTAGE?: number | null;
  TAXABLE?: boolean | null;
};
