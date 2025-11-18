import { createClient } from "@supabase/supabase-js";
import config from "./config";

const supabasePM = createClient(
  config.pmSupabaseUrl,
  config.pmSupabaseSecretKey
);

export default supabasePM;
