import { createClient } from "@supabase/supabase-js";
import config from "./config";

const supabaseAdmin = createClient(
  config.supabaseUrl,
  config.supabaseSecretKey
);

export default supabaseAdmin;
