export const AUDIT_ACTIONS = [
  // GENERAL
  {
    action: "LOGIN",
    module: "GENERAL",
    description_template: (metadata: any) => `The user logged in.`,
  },
  {
    action: "LOGOUT",
    module: "GENERAL",
    description_template: (metadata: any) => `The user logged out.`,
  },

  // API_KEYS
  {
    action: "CREATE_API_KEY",
    module: "API_KEYS",
    description_template: (metadata: any) =>
      `The user created API key "${metadata?.KEY_NAME}".`,
  },
  {
    action: "DELETE_API_KEY",
    module: "API_KEYS",
    description_template: (metadata: any) =>
      `The user deleted API key "${metadata?.KEY_NAME}".`,
  },
  {
    action: "CREATE_ENDPOINT",
    module: "API_KEYS",
    description_template: (metadata: any) =>
      `The user created endpoint "${metadata?.ENDPOINT}" in group "${metadata?.GROUP}".`,
  },

  // CUSTOMERS
  {
    action: "CREATE_CUSTOMER",
    module: "CUSTOMERS",
    description_template: (metadata: any) =>
      `The user created customer ${metadata?.CUSTOMER_EMAIL}.`,
  },
  {
    action: "UPDATE_CUSTOMER",
    module: "CUSTOMERS",
    description_template: (metadata: any) =>
      `The user updated customer ${metadata?.CUSTOMER_EMAIL}.`,
  },
  {
    action: "DELETE_CUSTOMER",
    module: "CUSTOMERS",
    description_template: (metadata: any) =>
      `The user deleted customer ${metadata?.CUSTOMER_EMAIL}.`,
  },
  {
    action: "GENERATE_LOGIN_LINK",
    module: "CUSTOMERS",
    description_template: (metadata: any) =>
      `The user generated login link for ${metadata?.CUSTOMER_EMAIL}.`,
  },
  {
    action: "CHANGE_CUSTOMER_EMAIL",
    module: "CUSTOMERS",
    description_template: (metadata: any) =>
      `The user changed customer email from ${metadata?.OLD_EMAIL} to ${metadata?.NEW_EMAIL}.`,
  },
  {
    action: "UPDATE_CUSTOMER_BALANCE",
    module: "CUSTOMERS",
    description_template: (metadata: any) =>
      `The user updated balance for ${metadata?.CUSTOMER_EMAIL} by ${metadata?.AMOUNT}.`,
  },
  {
    action: "RESET_STRIPE_CONNECTION",
    module: "CUSTOMERS",
    description_template: (metadata: any) =>
      `The user reset Stripe connection for ${metadata?.CUSTOMER_EMAIL}.`,
  },
  {
    action: "SYNC_STRIPE_ACCOUNT",
    module: "CUSTOMERS",
    description_template: (metadata: any) =>
      `The user synced Stripe account for ${metadata?.CUSTOMER_EMAIL}.`,
  },
  {
    action: "SYNC_STRIPE_CUSTOMER_TO_DB",
    module: "CUSTOMERS",
    description_template: (metadata: any) =>
      `The user synced a Stripe customer into our DB for ${metadata?.CUSTOMER_EMAIL}.`,
  },
  {
    action: "UPDATE_CUSTOMER_STATUS",
    module: "CUSTOMERS",
    description_template: (metadata: any) =>
      `The user changed status of ${metadata?.CUSTOMER_EMAIL} to ${metadata?.STATUS}.`,
  },
  {
    action: "UPDATE_CUSTOMER_VERIFICATION",
    module: "CUSTOMERS",
    description_template: (metadata: any) =>
      `The user updated verification for ${metadata?.CUSTOMER_EMAIL}.`,
  },
  {
    action: "EXPORT_CUSTOMERS_CSV",
    module: "CUSTOMERS",
    description_template: (metadata: any) => `The user exported customers CSV.`,
  },

  // ORDERS
  {
    action: "PROCEED_ORDER",
    module: "ORDERS",
    description_template: (metadata: any) =>
      `The user proceeded order #${metadata?.ORDER_ID}.`,
  },
  {
    action: "CANCEL_ORDER",
    module: "ORDERS",
    description_template: (metadata: any) =>
      `The user canceled order #${metadata?.ORDER_ID}.`,
  },
  {
    action: "SEND_CONTENT_APPROVAL",
    module: "ORDERS",
    description_template: (metadata: any) =>
      `The user sent content approval for order #${metadata?.ORDER_ID}.`,
  },
  {
    action: "SEND_ALTERNATIVE_FOR_PNR",
    module: "ORDERS",
    description_template: (metadata: any) =>
      `The user sent alternative publisher for order #${metadata?.ORDER_ID}.`,
  },
  {
    action: "SUGGEST_ALTERNATIVE",
    module: "ORDERS",
    description_template: (metadata: any) =>
      `The user suggested an alternative for order #${metadata?.ORDER_ID}.`,
  },
  {
    action: "DELIVER_ORDER",
    module: "ORDERS",
    description_template: (metadata: any) => {
      console.log(metadata);
      return `The user delivered order #${metadata?.ORDER_ID}.`;
    },
  },
  {
    action: "UNDO_DELIVERY",
    module: "ORDERS",
    description_template: (metadata: any) =>
      `The user reverted delivery for order #${metadata?.ORDER_ID}.`,
  },

  // WITHDRAWALS
  {
    action: "UNDO_WITHDRAWAL_PAID",
    module: "WITHDRAWALS",
    description_template: (metadata: any) =>
      `The user reverted withdrawal by ${metadata?.CUSTOMER_EMAIL} to unpaid.`,
  },
  {
    action: "MARK_WITHDRAWAL_PAID",
    module: "WITHDRAWALS",
    description_template: (metadata: any) =>
      `The user marked withdrawal by ${metadata?.CUSTOMER_EMAIL} as paid.`,
  },

  // PUBLISHERS
  {
    action: "CREATE_PUBLISHER",
    module: "PUBLISHERS",
    description_template: (metadata: any) =>
      `The user created publisher ${metadata?.PUBLISHER_NAME}.`,
  },
  {
    action: "UPDATE_PUBLISHER",
    module: "PUBLISHERS",
    description_template: (metadata: any) =>
      `The user updated publisher ${metadata?.PUBLISHER_NAME}.`,
  },
  {
    action: "DELETE_PUBLISHER",
    module: "PUBLISHERS",
    description_template: (metadata: any) =>
      `The user deleted publisher ${metadata?.PUBLISHER_NAME}.`,
  },
  {
    action: "ADD_PUBLISHER_CONTACT",
    module: "PUBLISHERS",
    description_template: (metadata: any) =>
      `The user added contact to publisher ${metadata?.PUBLISHER_NAME}.`,
  },
  {
    action: "UPDATE_PUBLISHER_CONTACT",
    module: "PUBLISHERS",
    description_template: (metadata: any) =>
      `The user updated contact for publisher ${metadata?.PUBLISHER_NAME}.`,
  },
  {
    action: "DELETE_PUBLISHER_CONTACT",
    module: "PUBLISHERS",
    description_template: (metadata: any) =>
      `The user deleted contact from publisher ${metadata?.PUBLISHER_NAME}.`,
  },
  {
    action: "ADD_SITE",
    module: "PUBLISHERS",
    description_template: (metadata: any) =>
      `The user added site ${metadata?.SITE_DOMAIN} to publisher ${metadata?.PUBLISHER_NAME}.`,
  },
  {
    action: "UPDATE_SITE",
    module: "PUBLISHERS",
    description_template: (metadata: any) =>
      `The user updated site ${metadata?.SITE_DOMAIN} for publisher ${metadata?.PUBLISHER_NAME}.`,
  },
  {
    action: "CREATE_PUBLISHER_OFFER",
    module: "PUBLISHERS",
    description_template: (metadata: any) =>
      `The user created offer ${metadata?.OFFER_NAME} for publisher ${metadata?.PUBLISHER_NAME}.`,
  },
  {
    action: "UPDATE_PUBLISHER_OFFER",
    module: "PUBLISHERS",
    description_template: (metadata: any) =>
      `The user updated offer ${metadata?.OFFER_NAME} for publisher ${metadata?.PUBLISHER_NAME}.`,
  },
  {
    action: "REMOVE_PUBLISHER_OFFER",
    module: "PUBLISHERS",
    description_template: (metadata: any) =>
      `The user removed offer ${metadata?.OFFER_NAME} from publisher ${metadata?.PUBLISHER_NAME}.`,
  },

  // INTERNAL_USERS
  {
    action: "CREATE_INTERNAL_USER",
    module: "INTERNAL_USERS",
    description_template: (metadata: any) =>
      `The user created internal user ${metadata?.TARGET_EMAIL}.`,
  },
  {
    action: "UPDATE_INTERNAL_USER",
    module: "INTERNAL_USERS",
    description_template: (metadata: any) =>
      `The user updated internal user ${metadata?.TARGET_EMAIL}.`,
  },
  {
    action: "DELETE_INTERNAL_USER",
    module: "INTERNAL_USERS",
    description_template: (metadata: any) =>
      `The user deleted internal user ${metadata?.TARGET_EMAIL}.`,
  },
  {
    action: "RESET_INTERNAL_USER_MFA",
    module: "INTERNAL_USERS",
    description_template: (metadata: any) =>
      `The user reset MFA for ${metadata?.TARGET_EMAIL}.`,
  },
  {
    action: "RESET_INTERNAL_USER_PASSWORD",
    module: "INTERNAL_USERS",
    description_template: (metadata: any) =>
      `The user reset password for ${metadata?.TARGET_EMAIL}.`,
  },
  {
    action: "UPDATE_PERMISSIONS",
    module: "INTERNAL_USERS",
    description_template: (metadata: any) =>
      `The user updated permissions for ${metadata?.TARGET_EMAIL}.`,
  },

  // Batches / Submissions
  {
    action: "UPLOAD_BATCH",
    module: "BATCHES",
    description_template: (metadata: any) =>
      `The user uploaded a new batch "${metadata.BATCH_NAME}".`,
  },
  {
    action: "DELETE_BATCH",
    module: "BATCHES",
    description_template: (metadata: any) =>
      `The user deleted batch "${metadata.BATCH_NAME}".`,
  },
  {
    action: "SUBMIT_BATCH_PRODUCTS",
    module: "BATCHES",
    description_template: (metadata: any) =>
      `The user submitted products for batch "${metadata.BATCH_NAME}".`,
  },
  {
    action: "UPDATE_BATCH_PRODUCT",
    module: "BATCHES",
    description_template: (metadata: any) =>
      `The user updated a product in batch "${metadata.BATCH_NAME}".`,
  },
  {
    action: "BULK_UPDATE_BATCH_PRODUCTS",
    module: "BATCHES",
    description_template: (metadata: any) =>
      `The user bulk-updated products in batch "${metadata.BATCH_NAME}".`,
  },
  {
    action: "BULK_DELETE_BATCH_PRODUCTS",
    module: "BATCHES",
    description_template: (metadata: any) =>
      `The user bulk-deleted products from batch "${metadata.BATCH_NAME}".`,
  },
  {
    action: "MARK_PUBLISHER_BATCH_SUBMISSION_READ",
    module: "BATCHES",
    description_template: (metadata: any) =>
      `The user marked publisher batch submission as read.`,
  },
  {
    action: "MARK_PUBLISHER_DOMAIN_SUBMISSION_READ",
    module: "BATCHES",
    description_template: (metadata: any) =>
      `The user marked publisher domain submission as read.`,
  },
  {
    action: "DELETE_PUBLISHER_DOMAIN_SUBMISSION",
    module: "BATCHES",
    description_template: (metadata: any) =>
      `The user deleted a publisher domain submission.`,
  },
  {
    action: "CREATE_PUBLISHER_DOMAIN_SUBMISSION_BATCH",
    module: "BATCHES",
    description_template: (metadata: any) =>
      `The user created new publisher domain submission batch.`,
  },

  // CONFIGURATIONS
  {
    action: "TOGGLE_SHOW_TECHNICAL_ERROR",
    module: "CONFIGS",
    description_template: (metadata: any) =>
      `The user toggled "Show Technical Error" setting.`,
  },

  // Learning Hub
  {
    action: "CREATE_LEARNING_CONTENT",
    module: "LEARNING_HUB",
    description_template: (metadata: any) =>
      `The user added new learning content "${metadata.TITLE}".`,
  },
  {
    action: "UPDATE_LEARNING_CONTENT",
    module: "LEARNING_HUB",
    description_template: (metadata: any) =>
      `The user updated learning content "${metadata.TITLE}".`,
  },
  {
    action: "DELETE_LEARNING_CONTENT",
    module: "LEARNING_HUB",
    description_template: (metadata: any) =>
      `The user deleted learning content "${metadata.TITLE}".`,
  },
];
