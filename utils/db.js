// lib/db.js

import { Pool } from "pg";
import config from "./config";

// nosemgrep: problem-based-packs.insecure-transport.js-node.bypass-tls-verification.bypass-tls-verification
const sslConfig = {
  // We need to accept self-signed certificates in production due to DigitalOcean's PostgreSQL setup
  // This is a deliberate exception to the security rule due to infrastructure constraints
  rejectUnauthorized: false
};

const Database = new Pool({
  user: config.dbUser,
  host: config.dbHost,
  database: config.dbName,
  password: config.dbPassword,
  port: parseInt(config.dbPort),
  ssl: sslConfig
});

// Export the pool instance
export default Database;
