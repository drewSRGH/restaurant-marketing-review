import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const creativeBucket = process.env.NEXT_PUBLIC_SUPABASE_CREATIVE_BUCKET ?? "marketing-creatives";

export function getSupabaseBrowserClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error("Missing Supabase browser environment variables.");
  }

  return createClient(url, anonKey);
}
