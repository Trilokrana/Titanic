export type IProject = {
  ID: string;
  CREATED_AT: string;
  DOMAIN: string;
  THUMBNAIL: string;
  THUMBNAIL_FETCHED: boolean;
};

export type ICustomerProject = {
  ID: string;
  CREATED_AT: string;
  PROJECT: string;
  THUMBNAIL: string;
  ORDERS_COUNT: number;
  PROCEEDING_COUNT: number;
  FAVORITES_COUNT: number;
  THUMBNAIL_FETCHED: boolean;
  STATUS?: "ARCHIVED" | "ACTIVE";
  ARCHIVED?: boolean;
  DOMAIN?: string;
};

export type IProjectFavorite = {
  PROJECT: string;
  PRODUCTS: string[];
};

export type ILinkProfile = {
  ID: string;
  CREATED_AT: string;
  DOMAIN: string;
  PROJECT: string;
  CUSTOMER_ID: string;
};
