export type ILearningContent = {
  ID: string;
  VIDEO_URL: string;
  THUMBNAIL_URL: string;
  TITLE?: string;
  DESCRIPTION?: string;
  CATEGORY?: string;
  IS_ACTIVE?: boolean;
  CLICKS?: number;
  CREATED_AT: string;
};
