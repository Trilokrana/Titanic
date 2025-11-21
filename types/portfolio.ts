export type IBatch = {
  ID: string;
  CREATED_AT: string;
  FROM: string;
  TITLE: string;
  DUPLICATE_SITES: number;
  PUBLISHED: number;
  NEW_SITES: number;
  READY_TO_PUBLISH: number;
  TOTAL_SITES: number;
  PROCESSED: number;
  IS_EXPLICIT: boolean;
};

export type IBatchProduct = {
  ID: string; // UUID
  CREATED_AT: string; // ISO timestamp
  DOMAIN?: string;
  STAGE: "OVERVIEW" | string;
  BATCH_ID?: string; // UUID
  BUYING_PRICE?: number;
  EXPLICIT_BUYING_PRICE?: number;
  EXPLICIT_SELLING_PRICE?: number;
  BUYING_PRICE_CURRENCY?: string;
  BUYING_PRICE_EUR_CONVERSION_RATE?: number;
  SELLING_PRICE?: number;
  DISCOUNTS?: string;
  ADVERTISING_LABELLING?: string;
  LINK_TYPE?: string;
  NOTES?: string;
  IS_RESELLER?: boolean;
  EMAILS?: string[];
  PHONES?: string[];
  LANGUAGE?: string;
  DELIVERY_DAYS?: number;
  AVERAGE_DELIVERY_DAYS?: number;
  TRAFFIC?: number;
  DR?: number;
  GUARANTEED_ONLINE_FOR?: string;
  CATEGORIES?: string;
  TAGS?: string;
  EXPLICIT_CONTENT?: string;
  EXPLICIT_SUBJECTS?: string;
  EXPLICIT_CONTENT_SURCHARGE?: string;
  CONTACT_FNAME?: string;
  CONTACT_LNAME?: string;
  COMPANY_NAME?: string;
  TLD?: string;
  LAST_METRICS_UPDATED_AT?: string;
  IS_PROCESSED?: boolean;
  IS_DUPLICATE?: boolean;
  IS_OWNER?: boolean;
  NEED_MANUAL_PRICE_CHECK?: boolean;
  IS_MANUAL_PRICE_CHECKED?: boolean;
  IS_OWNER_SOURCE?: string;
  PRIME?: boolean;
  MISSING_INFO?: boolean;
  CHECKED?: boolean;
  COMPETITOR_PRICES?: Array<{ COMPETITOR: string; PRICE: number }>;
  DUPLICATE_DATA?: null | {
    SELLING_PRICE: number;
    BUYING_PRICE: number;
    BUYING_PRICE_CURRENCY: string;
    GUARANTEED_ONLINE_FOR: string;
  };
};

export type TypeDomainSubmission = {
  ID: string;
  CREATED_AT: string;
  CUSTOMER_ID: string;
  DOMAIN: string;
  PRICE: number;
  EXPLICIT_PRICE: number;
  CURRENCY: string;
  LINK_TYPE: string;
  DISCOUNTS: string;
  LANGUAGE: string;
  ADVERTISING_LABELLING: string;
  ADVERTISING_LABELLING_NOTES: string;
  DELIVERY_DAYS: number;
  GUARANTEED_ONLINE_FOR: string;
  GUARANTEED_ONLINE_FOR_NOTES: string;
  EXPLICIT_SUBJECTS: string;
  EXPLICIT_SUBJECTS_NOTES: string;
  IS_OWNER: boolean;
  IS_OWNER_NOTES: string;
  IS_RESELLER: boolean;
  NEW_CATEGORIES: string;
  NEW_TAGS: string;
  NOTES: string;
  FNAME: string;
  LNAME: string;
  EMAIL: string;
  PHONE: string;
  SEEN_AT: string;
  BATCH_TRANSFER: string;
  IS_RESELLER_NOTES: string;
  customers: {
    EMAIL: string;
  };
};

export type ICompetitorData = {
  DOMAIN: string;
  COMPETITOR_PRICES: { COMPETITOR: string; PRICE: number }[];
  FOUND: boolean;
  SUGGESTED_RANGE: { min: number; max: number };
};
