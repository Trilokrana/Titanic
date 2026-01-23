export type IInternalPermissionMap = {
  [module: string]: {
    [submodule: string]: string[];
  };
};

export type IPermissionAction =
  | "view"
  | "manage"
  | "create_customer"
  | "delete_customer"
  | "generate_login_link"
  | "view_balance"
  | "manage_balance"
  | "create"
  | "delete"
  | "view_audit_logs";

export type IInternalPermission = {
  ID: string;
  MODULE: string;
  SUBMODULE?: string;
  ACTION: IPermissionAction;
  DESCRIPTION?: string;
  CREATED_AT: string;
  UPDATED_AT: string;
};

export type IInternalUser = {
  ID: string;
  CREATED_AT: string;
  EMAIL: string;
  FNAME: string;
  LNAME: string;
  DEPARTMENT: string;
  UUID: string;
  TYPE: string;
  STATUS: string;
  ACTIVE_MODE: "CLIENT" | "INTERNAL";
  LINKED_CLIENT_ACCOUNT: string;
  CREATED_BY: string;
  MFA_VERIFIED: boolean;
  // additional
  AAL?: any;
  MFA_ENROLLED?: boolean;
  PERMISSIONS?: PermissionKey[];
};

export type IInternalUserPermission = {
  ID: string;
  USER_ID: string;
  PERMISSION_ID: string;
  ASSIGNED_AT?: string;
  ASSIGNED_BY?: string;
};

export type PermissionKey =
  // ANALYTICS
  // Customers
  | "ANALYTICS-CUSTOMERS-overview"
  | "ANALYTICS-CUSTOMERS-balance"
  | "ANALYTICS-CUSTOMERS-behavior"
  | "ANALYTICS-CUSTOMERS-performance"

  // Industry
  | "ANALYTICS-INDUSTRY-revenue"
  | "ANALYTICS-INDUSTRY-stats"
  | "ANALYTICS-INDUSTRY-conversions"

  // Products
  | "ANALYTICS-PRODUCTS-popular"

  // LINKFINDER
  | "LINKFINDER-ALL-view"

  // CUSTOMERS
  | "CUSTOMERS-ALL-view"
  | "CUSTOMERS-ALL-manage"
  | "CUSTOMERS-ALL-create_customer"
  | "CUSTOMERS-ALL-delete_customer"
  | "CUSTOMERS-ALL-generate_login_link"
  | "CUSTOMERS-ALL-view_balance"
  | "CUSTOMERS-ALL-manage_balance"

  // ORDERS
  | "ORDERS-ALL-view"
  | "ORDERS-ALL-manage"
  | "ORDERS-BACKLINKS-view"
  | "ORDERS-BACKLINKS-manage"
  | "ORDERS-FORUMLINKS-view"
  | "ORDERS-FORUMLINKS-manage"
  | "ORDERS-LINKPACKAGES-view"
  | "ORDERS-LINKPACKAGES-manage"
  | "ORDERS-DISAVOW-view"
  | "ORDERS-DISAVOW-manage"
  | "ORDERS-PRESSRELEASE-view"
  | "ORDERS-PRESSRELEASE-manage"
  | "ORDERS-DIGITALPR-view"
  | "ORDERS-DIGITALPR-manage"

  // FULFILLMENTS
  | "FULFILLMENTS-ALL-view"
  | "FULFILLMENTS-ALL-manage"
  | "FULFILLMENTS-BACKLINKS-view"
  | "FULFILLMENTS-BACKLINKS-manage"
  | "FULFILLMENTS-FORUMLINKS-view"
  | "FULFILLMENTS-FORUMLINKS-manage"
  | "FULFILLMENTS-LINKPACKAGES-view"
  | "FULFILLMENTS-LINKPACKAGES-manage"
  | "FULFILLMENTS-DISAVOW-view"
  | "FULFILLMENTS-DISAVOW-manage"
  | "FULFILLMENTS-PRESSRELEASE-view"
  | "FULFILLMENTS-PRESSRELEASE-manage"
  | "FULFILLMENTS-DIGITALPR-view"
  | "FULFILLMENTS-DIGITALPR-manage"

  // WITHDRAWALS
  | "WITHDRAWALS-ALL-view"
  | "WITHDRAWALS-ALL-manage"

  // PRODUCTS
  | "PRODUCTS-ALL-view"
  | "PRODUCTS-ALL-manage"

  // PUBLISHERS
  | "PUBLISHERS-ALL-view"
  | "PUBLISHERS-ALL-manage"

  // PACKAGES
  | "PACKAGES-ALL-view"
  | "PACKAGES-ALL-manage"

  // BATCH UPLOAD
  | "BATCH_UPLOAD-ALL-view"
  | "BATCH_UPLOAD-ALL-manage"
  | "BATCHES-ALL-manage"

  // BALANCES
  | "BALANCES-ALL-view"
  | "BALANCES-ALL-manage"

  // CONFIGS
  | "CONFIGS-ALL-view"
  | "CONFIGS-ALL-manage"

  // USER MANAGEMENT
  | "USER_MANAGEMENT-ALL-view"
  | "USER_MANAGEMENT-ALL-create"
  | "USER_MANAGEMENT-ALL-manage"
  | "USER_MANAGEMENT-ALL-delete"
  | "USER_MANAGEMENT-ALL-view_audit_logs"

  // LEARNING HUB
  | "LEARNINGHUB-ALL-view"
  | "LEARNINGHUB-ALL-manage"

  // SUBMISSIONS
  | "SUBMISSIONS-ALL-view"
  | "SUBMISSIONS-ALL-manage"

  // API KEYS
  | "API_KEYS-ALL-view"
  | "API_KEYS-ALL-create"
  | "API_KEYS-ALL-delete"

  // SPECIAL PERMISSIONS
  | "SPECIAL_PERMISSIONS-ALL-view"
  | "SPECIAL_PERMISSIONS-ALL-manage";
