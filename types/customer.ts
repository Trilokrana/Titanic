import { User } from "@supabase/supabase-js";
import { IProjectFavorite } from "./project";

export type ICustomer = {
  ID: string;
  UUID: string;
  CREATED_AT: string;
  FNAME: string;
  COMPANY: string;
  ADDRESS: string;
  CITY: string;
  COUNTRY: string;
  POSTAL_CODE: string;
  VAT_ID: string;
  LNAME: string;
  EMAIL: string;
  PHONE: string;
  SPENT: string;
  LTV: string;
  STATUS: string;
  IS_VERIFIED: boolean;
  VERIFIED_AT: string;
  VERIFIED_BY: string;
  INDUSTRY: string;
  PROJECTS: string[];
  ARCHIVED_PROJECTS: string[];
  FAVORITES: string[];
  PROJECT_FAVORITES: IProjectFavorite[];
  LAST_LOGGED_IN: string;
  LAST_CHECKOUT_SESSION: string;
  CUSTOMER_DISCOUNT: number;
  LANGUAGE: string;
  PIPEDRIVE_ID: string;
  BUDGET: number;
  BALANCE: number;
  TAXABLE: boolean;
  MONTHLY_AI_CREDITS: number;
  MONTHLY_AI_CREDITS_USED: number;
  ACTIVATED_AT: string;
  STRIPE_CUST_ID: string;
  FIRST_ORDER_VALUE?: number;
  TOTAL_ORDERS: number;
  LINKFINDER_SUGGESTION: string[];
  BILLING_EMAIL: string;
  COMPANY_TYPE: string;
  SEO_TOOLS_USED: string;
  SEO_KNOWLEDGE: string;
  INTERESTS: string[];
  SOURCE: string;
  SOURCES: string[];
  OTHER_SOURCE: string;
  NEW_BUDGET: string;
  LEAD_SCORE: number;
  IS_INTERNAL: boolean;
  LINKED_INTERNAL_ACCOUNT: string;
  TEAM_ID: string;
  TEAM_NAME?: string | null;
  MEMBER_ROLE?: string | null;
  ACTIVE_ORG_ROLE?: string | null;
  MEMBER_PROJECTS?: string[];
  MEMBER_ID?: string | null;
  MEMBER_UUID?: string | null;
  MEMBER_STATUS?: string | null;
  MEMBER_FNAME?: string | null;
  MEMBER_LNAME?: string | null;
  MEMBER_EMAIL?: string | null;
};

export interface ICustomerAdmin extends ICustomer {
  UTM_SOURCE: string;
  UTM_MEDIUM: string;
  UTM_CAMPAIGN: string;
  UTM_TERM: string;
  UTM_CONTENT: string;
  CART: {
    ITEMS_COUNT: number;
    TOTAL: number;
    LAST_CART_ACTIVITY: string;
  };
}

export interface IUserSession extends User {
  isAdmin?: boolean;
  isSuperAdmin?: boolean;
  isMarketingAdmin?: boolean;
  isInternalAccount?: boolean;
  isDeactivated?: boolean;
  passwordAdded?: boolean;
  personalInformationAdded?: boolean;
  industryAdded?: boolean;
  budgetAdded?: boolean;
  customerRegistered?: boolean;
}
