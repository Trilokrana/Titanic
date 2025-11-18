import supabaseAdmin from "./supabase-admin";

// Core structure of the audit log entry
export interface AuditLogBase {
  IU_ID: string;
  IU_EMAIL?: string;
  ACTION: string;
  MODULE: string;
  RELEVANT_ID?: string | null;
  RELEVANT_TABLE?: string | null;
  RELEVANT_LABEL?: string | null;
  METADATA?: Record<string, any>;
}

// General log metadata type for dynamic fields
export type AuditMetadata = Record<string, any>;

// Record insertion handler (you can replace with supabase insert)
async function recordAuditLog(entry: AuditLogBase) {
  // Example: send to Supabase
  try {
    await supabaseAdmin.from("internal_audit_logs").insert([entry]);
    console.log("AUDIT_LOG:", entry);
  } catch (error) {
    console.log(error);
  }
}

// ----------------------------
// Factory creator
// ----------------------------
function createAuditFunction(
  module: string,
  action: string
): (
  data: Omit<AuditLogBase, "ACTION" | "MODULE"> & AuditMetadata
) => Promise<void> {
  return async (data) => {
    let {
      IU_ID,
      IU_EMAIL,
      RELEVANT_ID,
      RELEVANT_TABLE,
      RELEVANT_LABEL,
      ...metadata
    } = data;

    const logEntry: AuditLogBase = {
      IU_ID: IU_ID,
      IU_EMAIL: IU_EMAIL,
      ACTION: action,
      MODULE: module,
      RELEVANT_ID: RELEVANT_ID ?? null,
      RELEVANT_TABLE: RELEVANT_TABLE ?? null,
      RELEVANT_LABEL: RELEVANT_LABEL ?? null,
      METADATA: metadata,
    };

    await recordAuditLog(logEntry);
  };
}

// ----------------------------
// MODULE DEFINITIONS
// ----------------------------
export const InternalAudit = {
  GENERAL: {
    LOGIN: createAuditFunction("GENERAL", "LOGIN"),
    LOGOUT: createAuditFunction("GENERAL", "LOGOUT"),
  },

  API_KEYS: {
    CREATE_API_KEY: createAuditFunction("API_KEYS", "CREATE_API_KEY"),
    DELETE_API_KEY: createAuditFunction("API_KEYS", "DELETE_API_KEY"),
    CREATE_ENDPOINT: createAuditFunction("API_KEYS", "CREATE_ENDPOINT"),
  },

  CUSTOMERS: {
    CREATE_CUSTOMER: createAuditFunction("CUSTOMERS", "CREATE_CUSTOMER"),
    UPDATE_CUSTOMER: createAuditFunction("CUSTOMERS", "UPDATE_CUSTOMER"),
    DELETE_CUSTOMER: createAuditFunction("CUSTOMERS", "DELETE_CUSTOMER"),
    GENERATE_LOGIN_LINK: createAuditFunction(
      "CUSTOMERS",
      "GENERATE_LOGIN_LINK"
    ),
    CHANGE_CUSTOMER_EMAIL: createAuditFunction(
      "CUSTOMERS",
      "CHANGE_CUSTOMER_EMAIL"
    ),
    UPDATE_CUSTOMER_BALANCE: createAuditFunction(
      "CUSTOMERS",
      "UPDATE_CUSTOMER_BALANCE"
    ),
    RESET_STRIPE_CONNECTION: createAuditFunction(
      "CUSTOMERS",
      "RESET_STRIPE_CONNECTION"
    ),
    SYNC_STRIPE_ACCOUNT: createAuditFunction(
      "CUSTOMERS",
      "SYNC_STRIPE_ACCOUNT"
    ),
    SYNC_STRIPE_CUSTOMER_TO_DB: createAuditFunction(
      "CUSTOMERS",
      "SYNC_STRIPE_CUSTOMER_TO_DB"
    ),
    UPDATE_CUSTOMER_STATUS: createAuditFunction(
      "CUSTOMERS",
      "UPDATE_CUSTOMER_STATUS"
    ),
    UPDATE_CUSTOMER_VERIFICATION: createAuditFunction(
      "CUSTOMERS",
      "UPDATE_CUSTOMER_VERIFICATION"
    ),
    EXPORT_CUSTOMERS_CSV: createAuditFunction(
      "CUSTOMERS",
      "EXPORT_CUSTOMERS_CSV"
    ),
  },

  ORDERS: {
    PROCEED_ORDER: createAuditFunction("ORDERS", "PROCEED_ORDER"),
    CANCEL_ORDER: createAuditFunction("ORDERS", "CANCEL_ORDER"),
    SEND_CONTENT_APPROVAL: createAuditFunction(
      "ORDERS",
      "SEND_CONTENT_APPROVAL"
    ),
    SEND_ALTERNATIVE_FOR_PNR: createAuditFunction(
      "ORDERS",
      "SEND_ALTERNATIVE_FOR_PNR"
    ),
    SUGGEST_ALTERNATIVE: createAuditFunction("ORDERS", "SUGGEST_ALTERNATIVE"),
    DELIVER_ORDER: createAuditFunction("ORDERS", "DELIVER_ORDER"),
    UNDO_DELIVERY: createAuditFunction("ORDERS", "UNDO_DELIVERY"),
  },

  WITHDRAWALS: {
    UNDO_WITHDRAWAL_PAID: createAuditFunction(
      "WITHDRAWALS",
      "UNDO_WITHDRAWAL_PAID"
    ),
    MARK_WITHDRAWAL_PAID: createAuditFunction(
      "WITHDRAWALS",
      "MARK_WITHDRAWAL_PAID"
    ),
  },

  BATCHES: {
    UPLOAD_BATCH: createAuditFunction("BATCHES", "UPLOAD_BATCH"),
    DELETE_BATCH: createAuditFunction("BATCHES", "DELETE_BATCH"),
    SUBMIT_BATCH_PRODUCTS: createAuditFunction(
      "BATCHES",
      "SUBMIT_BATCH_PRODUCTS"
    ),
    UPDATE_BATCH_PRODUCT: createAuditFunction(
      "BATCHES",
      "UPDATE_BATCH_PRODUCT"
    ),
    BULK_UPDATE_BATCH_PRODUCTS: createAuditFunction(
      "BATCHES",
      "BULK_UPDATE_BATCH_PRODUCTS"
    ),
    BULK_DELETE_BATCH_PRODUCTS: createAuditFunction(
      "BATCHES",
      "BULK_DELETE_BATCH_PRODUCTS"
    ),
    MARK_PUBLISHER_BATCH_SUBMISSION_READ: createAuditFunction(
      "BATCHES",
      "MARK_PUBLISHER_BATCH_SUBMISSION_READ"
    ),
    MARK_PUBLISHER_DOMAIN_SUBMISSION_READ: createAuditFunction(
      "BATCHES",
      "MARK_PUBLISHER_DOMAIN_SUBMISSION_READ"
    ),
    DELETE_PUBLISHER_DOMAIN_SUBMISSION: createAuditFunction(
      "BATCHES",
      "DELETE_PUBLISHER_DOMAIN_SUBMISSION"
    ),
    CREATE_PUBLISHER_DOMAIN_SUBMISSION_BATCH: createAuditFunction(
      "BATCHES",
      "CREATE_PUBLISHER_DOMAIN_SUBMISSION_BATCH"
    ),
  },

  CONFIGS: {
    TOGGLE_SHOW_TECHNICAL_ERROR: createAuditFunction(
      "CONFIGS",
      "TOGGLE_SHOW_TECHNICAL_ERROR"
    ),
  },

  LEARNING_HUB: {
    CREATE_LEARNING_CONTENT: createAuditFunction(
      "LEARNING_HUB",
      "CREATE_LEARNING_CONTENT"
    ),
    UPDATE_LEARNING_CONTENT: createAuditFunction(
      "LEARNING_HUB",
      "UPDATE_LEARNING_CONTENT"
    ),
    DELETE_LEARNING_CONTENT: createAuditFunction(
      "LEARNING_HUB",
      "DELETE_LEARNING_CONTENT"
    ),
  },

  PUBLISHERS: {
    CREATE_PUBLISHER: createAuditFunction("PUBLISHERS", "CREATE_PUBLISHER"),
    UPDATE_PUBLISHER: createAuditFunction("PUBLISHERS", "UPDATE_PUBLISHER"),
    DELETE_PUBLISHER: createAuditFunction("PUBLISHERS", "DELETE_PUBLISHER"),
    ADD_PUBLISHER_CONTACT: createAuditFunction(
      "PUBLISHERS",
      "ADD_PUBLISHER_CONTACT"
    ),
    UPDATE_PUBLISHER_CONTACT: createAuditFunction(
      "PUBLISHERS",
      "UPDATE_PUBLISHER_CONTACT"
    ),
    DELETE_PUBLISHER_CONTACT: createAuditFunction(
      "PUBLISHERS",
      "DELETE_PUBLISHER_CONTACT"
    ),
    ADD_SITE: createAuditFunction("PUBLISHERS", "ADD_SITE"),
    UPDATE_SITE: createAuditFunction("PUBLISHERS", "UPDATE_SITE"),
    CREATE_PUBLISHER_OFFER: createAuditFunction(
      "PUBLISHERS",
      "CREATE_PUBLISHER_OFFER"
    ),
    UPDATE_PUBLISHER_OFFER: createAuditFunction(
      "PUBLISHERS",
      "UPDATE_PUBLISHER_OFFER"
    ),
    REMOVE_PUBLISHER_OFFER: createAuditFunction(
      "PUBLISHERS",
      "REMOVE_PUBLISHER_OFFER"
    ),
  },

  INTERNAL_USERS: {
    CREATE_INTERNAL_USER: createAuditFunction(
      "INTERNAL_USERS",
      "CREATE_INTERNAL_USER"
    ),
    UPDATE_INTERNAL_USER: createAuditFunction(
      "INTERNAL_USERS",
      "UPDATE_INTERNAL_USER"
    ),
    DELETE_INTERNAL_USER: createAuditFunction(
      "INTERNAL_USERS",
      "DELETE_INTERNAL_USER"
    ),
    RESET_INTERNAL_USER_MFA: createAuditFunction(
      "INTERNAL_USERS",
      "RESET_INTERNAL_USER_MFA"
    ),
    RESET_INTERNAL_USER_PASSWORD: createAuditFunction(
      "INTERNAL_USERS",
      "RESET_INTERNAL_USER_PASSWORD"
    ),
    UPDATE_PERMISSIONS: createAuditFunction(
      "INTERNAL_USERS",
      "UPDATE_PERMISSIONS"
    ),
  },
} as const;
