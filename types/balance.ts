export type IBalanceTransaction = {
  ID: string; // uuid is treated as string in TypeScript
  CREATED_AT: Date;
  TYPE: string;
  STATUS: string;
  NOTES: string | null;
  ORDER_ID: string;
  AMOUNT: number;
  NEW_BALANCE: number;
  PRODUCT: string | null; // Assuming this can be null
  PROJECT: string | null; // Assuming this can be null
};
