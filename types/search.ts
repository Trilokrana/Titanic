export type TSerpResult = {
  URL: string;
  DR: number;
  RD: number;
  TRAFFIC_VALUE: number;
};

export type TSearchAiQuery = {
  target: string;
  region: string;
  keywords: string[];
  competitors: string[];
};

export type TaiSearchHistory = {
  ID: string;
  PROJECT: string;
  PROJECT_DR: number;
  PROJECT_RD: number;
  PRODUCTS_COUNT: number;
  KEYWORDS: string;
};

export type TSearchData = {
  ID?: string;
  CUSTOMER_ID?: string;
  TARGET: string;
  PROJECT: string;
  REGION: string;
  PROJECT_DR: number | null;
  PROJECT_RD: number | null;
  PROJECT_LD: number | null;
  PROJECT_DA: number | null;
  PROJECT_SI: number | null;
  PROJECT_SS: number | null;
  PROJECT_TRAFFIC: number | null;
  TARGET_CATEGORIES: string | null;
  TARGET_TAGS: string | null;
  EXPLICIT_CATEGORIES?: string | null;
  EXECUTION_TIME?: number | null;
  TOKENS_CONSUMED?: number | null;
  IS_EXPLICIT_SEARCH: boolean;
};

export type TSearchDataMini = {
  ID?: string;
  CUSTOMER_ID?: string;
  TARGET: string;
  PROJECT: string;
  REGION: string;
  EXECUTION_TIME?: number | null;
  TOKENS_CONSUMED?: number | null;
};

export type TCompetitor = {
  ID?: string;
  DOMAIN: string;
  DR: number | null;
  MONTHLY_TRAFFIC: number | null;
};

export type TKeywordData = {
  ID?: string;
  CREATED_AT?: string;
  UPDATED_AT?: string;
  LINKFINDER_SEARCH_ID?: string;
  KEYWORD?: string;
  REGION?: string;
  KEYWORD_VOLUME?: number | null;
  KEYWORD_CPC?: number | null;
  KEYWORD_DIFFICULTY?: number | null;
  PROJECT_RANK?: number | null;
  TARGET_RANK?: number | null;
  RANKING_URL?: string | null;
  SERP_RESULT?: TSerpResult[];
};

export type TRecommendedProduct = {
  ID: string;
  DOMAIN: string;
  LANGUAGE: string;
  SALE: number;
  RD: number;
  DR: number;
  DA: number;
  LD: number;
  CATEGORY: string;
  TAGS: string;
  NEW_CATEGORIES: string;
  NEW_TAGS: string;
  SI: number;
  TRAFFIC: number;
  PRICE: number;
  RL_RATIO: number;
  AVERAGE_DELIVERY_DAYS: number;
  COMPETITORS_MATCHED: string[];
  CATEGORIES_MATCHED: string[];
  TAGS_MATCHED: string[];
  IS_COMPETITOR_LINK: boolean;
  IS_LINKFINDER_SUGGESTION: boolean;
  IS_TOPIC_RELEVANT: boolean;
  POINTS: number;
  EXPLICIT_SUBJECTS_TEMP: string;
  EXPLICIT_CONTENT_TEMP: string;
};

export type TResult = {
  LINKFINDER_SEARCH_ID?: string;
  DOMAIN?: string;
  COMPETITORS_MATCHED?: [];
  CATEGORIES_MATCHED?: [];
  TAGS_MATCHED?: [];
  IS_COMPETITOR_LINK?: boolean;
  IS_LINKFINDER_SUGGESTION?: boolean;
  POINTS: number;
  RL_RATIO: number;
};

export type TSearchDataAdmin = {
  ID: string;
  CREATED_AT: string;
  PROJECT: string;
  CUSTOMER_EMAIL: string;
  TARGET_CATEGORIES: string;
  EXPLICIT_CATEGORIES: string;
  EXECUTION_TIME: number;
  RESULTS_COUNT: number;
};

// ------------------ OLD TYPES ------------------ //

export type ISearchAiResult = {
  ID: string;
  CREATED_AT: string;
  CUSTOMER_ID: string;
  CUSTOMER_EMAIL?: string;
  PROJECT: string;
  TARGET: string;
  RANKING_URL: string;
  TARGET_CATEGORIES: string;
  TARGET_TAGS: string;
  AVERAGE_DR: number;
  AVERAGE_RD: number;
  KEYWORD: string;
  REGION: string;
  PROJECT_RANK: number;
  TARGET_RANK: number;
  KEYWORD_DIFFICULTY: number;
  KEYWORD_VOLUME: number;
  KEYWORD_CPC: number;
  TOP_COMPETITORS: string[];
  PRODUCTS: IRecommendedProduct[];
  SERP_RESULT: TSerpResult[];
  PRODUCTS_COUNT: number;
  EXECUTION_TIME: string;
  TOKENS_CONSUMED: number;
  PROJECT_DR: number;
  PROJECT_RD: number;
};

export type IRecommendedProduct = {
  ID: string;
  DOMAIN: string;
  LANGUAGE: string;
  CATEGORY: string;
  DR: number;
  DA: number;
  CF?: number;
  TF: number;
  LD: number;
  SI: number;
  RD: number;
  TRAFFIC: number;
  TLD: string;
  COUNTRY: string;
  PRICE: number;
  SALE: number;
  NEW_CATEGORIES: string;
  NEW_TAGS: string;
  TAGS?: string;
  OVERALL_RATING: number;
  PREVIOUSLY_ORDERED?: boolean;
  AVAILABLE?: boolean;
  POINTS: number;
  RL_RATIO: number;
  COMPETITORS_MATCHED: string[];
  CATEGORIES_MATCHED: string[];
  TAGS_MATCHED: string[];
  COMPETITORS_MATCHED_COUNT: number;
  CATEGORIES_MATCHED_COUNT: number;
  TAGS_MATCHED_COUNT: number;
  AVERAGE_DELIVERY_DAYS: number;
};
