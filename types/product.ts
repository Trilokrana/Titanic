import { IFeedback } from "./feedback";
import { ILinkProfile } from "./project";

export type IProduct = {
  ID: string;
  CREATED_AT: string;
  LAST_UPDATED_AT: string;
  DOMAIN: string;
  LANGUAGE: string;
  CATEGORY: string;
  DR: number;
  DA: number;
  CF?: number;
  TF: number;
  SI: number;
  RD: number;
  LD: number;
  SS: number;
  TRAFFIC: number;
  RL_RATIO: number;
  TLD: string;
  COUNTRY: string;
  PRICE: number;
  FINAL_PRICE: number;
  SALE: number;
  EXPLICIT_SALE: number;
  CATEGORIES?: string[];
  NEW_CATEGORIES: string;
  NEW_TAGS: string;
  TAGS?: string[];
  OVERALL_RATING: number;
  PREVIOUSLY_ORDERED?: boolean;
  FEEDBACKS?: IFeedback[];
  AVAILABLE?: boolean;
  EK: number;
  PUBLISHER_EMAIL: string;
  LINK_PROFILES?: ILinkProfile[];
  NOTES?: string;
  SALE_PRICE: number;
  IS_PRIME: boolean;
  TRAFFIC_HISTORY_TREND: ITrend;
  EXPLICIT_SUBJECTS_TEMP?: string;
  EXPLICIT_PRICE?: number;
  EXPLICIT_CONTENT_TEMP?: string;
  PR_HOMEPAGE_FEATURED?: boolean;
  PR_ID?: string;
  PR_TAGLINE_1?: string;
  PR_TAGLINE_2?: string;
  LATEST_LOG?: LatestLog;
  BATCH_UPLOAD?: Boolean;
  orders?: { count: number }[];
  PRODUCT_NOTE_GERMAN: string[];
  PRODUCT_NOTE_ENGLISH: string[];
  LINK_TYPE: string;
};

export type ITrend = "UPWARD" | "DOWNWARD" | "SIDEWAYS" | null;

export type ITrafficData = {
  ID: string;
  CREATED_AT: string;
  DOMAIN: string;
  TRAFFIC: number;
  DATE: string;
};

export type LatestLog = {
  ID: string;
  CREATED_AT: string;
  DOMAIN: string;
  CHANGED_COLUMN: string;
  PREVIOUS_VALUE: string;
  NEW_VALUE: string;
};
