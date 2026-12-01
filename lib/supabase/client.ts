import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseKey, supabaseUrl } from "./env";

let client: SupabaseClient | undefined;

export function getSupabase(): SupabaseClient {
  if (!supabaseUrl || !supabaseKey) throw new Error("Supabase is not configured.");
  return (client ??= createBrowserClient(supabaseUrl, supabaseKey));
}
