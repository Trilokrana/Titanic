import { IEditColumn } from "@/components/Others/SortableCheckboxGroup";
import { IStateRange } from "./filter";

export type IProductTablePreset = {
  ID: string;
  CREATED_AT: string;
  CUSTOMER_ID?: string | null;
  PROJECT?: string | null;
  CATEGORY?: string[] | null;
  TREND?: string[] | null;
  TYPE?: string[] | null;
  TLD?: string[] | null;
  LANGUAGE?: string[] | null;
  COUNTRY?: string[] | null;
  PRICE_MIN?: number | null;
  PRICE_MAX?: number | null;
  SORT_COLUMN?: string | null;
  SORT_ORDER?: string | null;
  COLUMNS?: IEditColumn[] | null;
  STAT_FILTERS?: IStateRange[] | null;
  NAME?: string | null;
};
