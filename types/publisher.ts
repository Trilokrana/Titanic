export type TPublisherContact = {
  ID: string;
  CREATED_AT: string;
  FNAME: string;
  LNAME: string;
  EMAIL: string;
  PHONE: string;
  PUBLISHER_ID: string;
  UPDATED_AT: string;
};

export type TPublisher = {
  ID: string;
  CREATED_AT: string;
  COMPANY_NAME: string;
  NOTES: string;
  DISCOUNTS: string;
  UPDATED_AT: string;
  TOTAL_EK: string;
  CONTACTS: TPublisherContact[];
};

export type TPublisherDomain = {
  ID: string;
  CREATED_AT: string; // ISO date string
  BUYING_PRICE: string;
  BUYING_PRICE_CURRENCY: string;
  DISCOUNTS: string;
  ADVERTISING_LABELLING: string;
  LINK_TYPE: string;
  NOTES: string;
  IS_RESELLER: boolean | null;
  IS_OWNER: boolean;
  DELIVERY_DAYS: string;
  GUARANTEED_ONLINE_FOR: string;
  EXPLICIT_CONTENT: string;
  EXPLICIT_SUBJECTS: string;
  EXPLICIT_CONTENT_SURCHARGE: string;
  PUBLISHER_ID: string;
  DOMAIN: string;
  UPDATED_AT: string; // ISO date string
  BUYING_PRICE_EUR_CONVERSION_RATE: number | null;
  PRIME: boolean | null;
  COST: string;
  EXPLICIT_COST: string | null;
  TOTAL_ROWS: string;
  TOTAL_PRICE: string | null;
  TOTAL_COST: string | null;
  TOTAL_PROFIT: string | null;
  TOTAL_SALES: string;
  SALE_PRICE?: string;
  EXPLICIT_SALE_PRICE?: string;
};

export type TPublisherOrder = {
  TOTAL_ROWS: number;
  ID: string;
  PRODUCT: string;
  CREATED_AT: string;
  PRICE: number;
  EK?: number;
  FULFILLED_AT?: string;
  PROFIT?: number;
  EXTRAS_PRICE?: number;
};

export type TPublisherDomainData = {
  OFFER_ID: string;
  PRODUCT_ID: string;
  DOMAIN: string;
  NOTES: string;
  BUYING_PRICE: number | string;
  BUYING_PRICE_CURRENCY: string;
  BUYING_PRICE_EUR_CONVERSION_RATE: number | string;
  COST?: number | string;
  PRICE: number | string;
  SALE?: number | string;
  EXPLICIT_SALE?: number | string;
  DR?: number | string;
  DA?: number | string;
  SI?: number | string;
  RL_RATIO?: number | string;
  RD?: number | string;
  LD?: number | string;
  SS?: number | string;
  AS?: number | string;
  KEYWORDS?: number | string;
  TRAFFIC?: number | string;
  LANGUAGE?: string;
  NEW_TAGS?: string[]; // changed to array
  NEW_CATEGORIES?: string[]; // changed to array
  ADVERTISING_LABELLING?: string;
  LINK_TYPE?: string;
  IS_RESELLER?: boolean;
  IS_OWNER?: boolean;
  AVAILABLE?: boolean;
  DELIVERY_DAYS?: number | string;
  GUARANTEED_ONLINE_FOR?: string;
  DISCOUNTS?: string;
  EXPLICIT_CONTENT?: string;
  EXPLICIT_SUBJECTS?: string[]; // changed to array
  EXPLICIT_CONTENT_SURCHARGE?: string;
  EXPLICIT_PRICE?: number | string;
  EXPLICIT_BUYING_PRICE?: number | string;
  COUNTRY?: string;
  DISCOUNTED_PRICE?: number | string;
  PROFIT?: number | string;
};
