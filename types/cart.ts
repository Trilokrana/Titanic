export type ICartItem = {
  ID: string;
  LINK_TYPE: string;
  PR_PRODUCT_ID?: string;
  PR_HOMEPAGE_FEATURED?: boolean;
  PR_TAGLINE_1?: string;
  PR_TAGLINE_2?: string;
  PR_IMPRESSIONS?: number;
  PRODUCT: string;
  PRODUCT_ID: string;
  CREATED_AT: string;
  ORIGINAL_PRICE: number;
  CUSTOMER_DISCOUNT: number;
  SALE: number;
  DISCOUNT_VALUE: number;
  DISCOUNT_PERCENTAGE: number;
  PRICE: number;
  EXTRAS_PRICE: number;
  EXTENDED_CONTENT: boolean;
  TEXT_APPROVAL: boolean;
  LINKFINDER_ID?: string;
  EXPLICIT_CONTENT: boolean;
  IS_PRIME?: boolean;
  EXPLICIT_PRICE?: number;
  EXPLICIT_PRICE_ORIGINAL?: number;
  EXPLICIT_CONTENT_AVAILABLE?: string;
  PRODUCT_NOTE_GERMAN?: [];
  PRODUCT_NOTE_ENGLISH?: [];
  IS_OT_PRODUCT: boolean;
  OT_PRODUCT_ID: string;
  OT_PRODUCT_NAME: string;
  OT_PRODUCT_TYPE: string;
  OT_PRODUCT_ITEMS_COUNT: number;
  OT_PRODUCT_STRIPE_ID: string;
  OT_PRODUCT_STRIPE_TEST_ID: string;
  LINKFINDER_SEARCH_ID?: string;
  LINK_PROFILES: string[];
};

export type ICartListItem = {
  PRODUCT_ID: string;
  PRODUCT_QTY: number;
};

export type ICartUpdateItem = {
  ID?: string;
  PRODUCT?: string;
  OT_PRODUCT_ID?: string;
  LINKFINDER_ID?: string;
  TEXT_APPROVAL?: boolean;
  EXTENDED_CONTENT?: boolean;
  EXPLICIT_CONTENT?: boolean;
  IS_PRIME?: boolean;
  PR_PRODUCT_ID?: string;
  PR_IMPRESSIONS?: number;
  LINKFINDER_SEARCH_ID?: string;
};

export type ICart = {
  ID: string; // UUIDs are represented as strings in TypeScript
  CREATED_AT: Date; // Timestamps map to Date objects
  LAST_CART_ACTIVITY: Date; // Same as above for timestamps
  ITEMS: ICartItem[];
  TOTAL: number; // Numeric types are represented as number in TypeScript
  ITEMS_COUNT: number; // Same as above for integer types
  BALANCE_DEDUCTION: number;
  PAYMENT_FEE: number;
  USE_BALANCE: boolean;
};

export type IPayment = {
  ID?: string; // UUID
  CREATED_AT?: string; // Timestamp with time zone
  ITEMS_COUNT: number;
  ITEMS: any[]; // Assuming jsonb[] translates to any[]
  AMOUNT_PAID: number;
  CUSTOMER_ID: string;
  SESSION_ID?: string;
  STATUS: string;
  ORDERS?: string[];
  TOTAL: number;
  TAX_PERCENTAGE: number;
  TAX_AMOUNT: number;
  PAYMENT_FEE_PERCENTAGE: number;
  PAYMENT_FEE_AMOUNT: number;
  DISCOUNT: number;
  IS_LINK_PACKAGE?: boolean;
  IS_FORENLINK?: boolean;
  BALANCE_DEDUCTION: number;
  TRANSACTION_ID?: string; // UUID
  TAXABLE?: boolean;
  IS_LINKPLANNER?: boolean;
};
