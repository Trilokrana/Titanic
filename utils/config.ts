/**
 * Configuration module to handle environment variables
 *
 * This module retrieves configuration values from different sources based on the environment:
 * - In production (DigitalOcean): Uses environment variables set in the platform settings
 * - In development: Uses values from .env.development file
 */

// Helper to determine if we're running in production environment
const isProduction = process.env.NODE_ENV === "production";

// Configuration interface
interface Config {
  // Stripe
  stripePublishableKey: string;
  stripeSecretKey: string;
  stripeWebhookSecret: string;
  taxRate: string;

  // Supabase
  supabaseUrl: string;
  supabaseAnonKey: string;
  supabaseSecretKey: string;

  // Host
  host: string;

  // Security
  jwtSecret: string;

  // Integrations
  klaviyoAdminKey: string;
  asanaAccessToken: string;
  pipedriveApiToken: string;
  pipedriveApiKey: string; // Additional Pipedrive key
  ahrefApiKey: string;
  ahrefLinkfinderApiKey: string;
  serperApiKey: string;
  webpilotApiKey: string;
  openaiApiKey: string;
  airtableAccessToken: string;
  sistrixApiKey: string;
  sistrixApiFallbackKey: string;
  rapidApiKey: string;
  mozApiKey: string;
  missiveApiKey: string;
  miniLFApiKey: string;
  qontoApiKey: string; // Qonto integration
  googleApiToken: string; // Google API access

  // Price monitor
  pmSupabaseUrl: string;
  pmSupabaseSecretKey: string;

  // Database
  dbUser: string;
  dbPassword: string;
  dbHost: string;
  dbPort: string;
  dbName: string;

  // reCaptcha
  recaptchaKey: string;
  recaptchaSecret: string;

  // Google
  googleClientId: string;
  googleClientSecret: string;

  // VAT
  vatSenseApiKey: string;

  // Mailgun
  mailgunPublicApiKey: string;
  mailgunApiKey: string;
  mailgunDomain: string;
  mailgunHost: string;

  // Slack
  slackOrderWebhookUrl: string;
  slackRegistrationWebhookUrl: string;

  // Development
  devPassword?: string;
  passwordProtect?: string; // For development password protection
  tsStrictMode?: string; // TypeScript configuration
}

// Load and validate configuration
const config: Config = {
  // Stripe
  stripePublishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "",
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
  taxRate: process.env.TAX_RATE || "",

  // Supabase
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  supabaseSecretKey: process.env.SUPABASE_SECRET_KEY || "",

  // Host
  host: process.env.NEXT_PUBLIC_HOST || "",

  // Security
  jwtSecret: process.env.JWT_SECRET || "",

  // Integrations
  klaviyoAdminKey: process.env.KLAVIYO_ADMIN_KEY || "",
  asanaAccessToken: process.env.ASANA_ACCESS_TOKEN || "",
  pipedriveApiToken: process.env.PIPEDRIVE_API_TOKEN || "",
  pipedriveApiKey: process.env.PIPEDRIVE_API_KEY || "",
  ahrefApiKey: process.env.AHREF_API_KEY || "",
  ahrefLinkfinderApiKey: process.env.AHREF_LINKFINDER_API_KEY || "",
  serperApiKey: process.env.SERPER_API_KEY || "",
  webpilotApiKey: process.env.WEBPILOT_API_KEY || "",
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  airtableAccessToken: process.env.AIRTABLE_ACCESS_TOKEN || "",
  sistrixApiKey: process.env.SISTRIX_API_KEY || "",
  sistrixApiFallbackKey: process.env.SISTRIX_API_KEY_FALLBACK || "",
  rapidApiKey: process.env.RAPID_API_KEY || "",
  mozApiKey: process.env.MOZ_API_KEY || "",
  missiveApiKey: process.env.MISSIVE_API_KEY || "",
  miniLFApiKey: process.env.MINI_LF_API_KEY || "",
  qontoApiKey: process.env.QONTO_API_KEY || "",
  googleApiToken: process.env.GOOGLE_API_TOKEN || "",

  // Price monitor
  pmSupabaseUrl: process.env.PM_SUPABASE_URL || "",
  pmSupabaseSecretKey: process.env.PM_SUPABASE_SECRET_KEY || "",

  // Database
  dbUser: process.env.DB_USER || "",
  dbPassword: process.env.DB_PASSWORD || "",
  dbHost: process.env.DB_HOST || "",
  dbPort: process.env.DB_PORT || "",
  dbName: process.env.DB_NAME || "",

  // reCaptcha
  recaptchaKey: process.env.NEXT_PUBLIC_RECAPTCHA_KEY || "",
  recaptchaSecret: process.env.RECAPTCHA_SECRET || "",

  // Google
  googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || "",

  // VAT
  vatSenseApiKey: process.env.VAT_SENSE_API_KEY || "",

  // Mailgun
  mailgunPublicApiKey: process.env.MAILGUN_PUBLIC_API_KEY || "",
  mailgunApiKey: process.env.MAILGUN_API_KEY || "",
  mailgunDomain: process.env.MAILGUN_DOMAIN || "",
  mailgunHost: process.env.MAILGUN_HOST || "",

  // Slack
  slackOrderWebhookUrl: process.env.SLACK_ORDER_WEBHOOK_URL || "",
  slackRegistrationWebhookUrl: process.env.SLACK_REGISTRATION_WEBHOOK_URL || "",
};

// Add development-only configurations
if (!isProduction) {
  config.devPassword = process.env.DEV_PASSWORD;
  config.passwordProtect = process.env.PASSWORD_PROTECT;
  config.tsStrictMode = process.env.TS_STRICT_MODE;
}

// Validate required configuration in production
if (isProduction) {
  const requiredKeys: Array<keyof Config> = [
    "stripePublishableKey",
    "stripeSecretKey",
    "supabaseUrl",
    "supabaseAnonKey",
    "supabaseSecretKey",
    "host",
    // Add other required keys here
  ];

  const missingKeys = requiredKeys.filter((key) => !config[key]);
  if (missingKeys.length > 0) {
    console.error(`Missing required configuration: ${missingKeys.join(", ")}`);
    if (typeof window === "undefined") {
      // Only exit in server environment, not on client-side
      process.exit(1);
    }
  }
}

export default config;
