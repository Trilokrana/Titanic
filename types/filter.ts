export type IFilter = {
  col: string;
  search: string;
};

export type IFilterOpts = {
  label?: string;
  value: string;
  checked: boolean;
};

export type IPriceRange = {
  min: number;
  max: number;
};

export type IDateRange = {
  start: string | null;
  end: string | null;
};

export type IStateRange = {
  key: string;
  min: number | null;
  max: number | null;
  displayMinVal?: string | number | null;
  displayMaxVal?: string | number | null;
};
