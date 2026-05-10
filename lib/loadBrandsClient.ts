"use client";

import { defaultBrands } from "@/lib/brandDefaults";
import { getSupabaseBrowserClient } from "@/lib/supabaseBrowser";
import type { Brand } from "@/lib/types";

export async function loadBrandsClient(): Promise<Brand[]> {
  try {
    const response = await fetch("/api/brands", { cache: "no-store" });

    if (response.ok) {
      const payload = await response.json();
      if (
        Array.isArray(payload.brands) &&
        payload.brands.length > 0 &&
        payload.brands.every((brand: Brand) => !brand.id.startsWith("local-"))
      ) {
        return payload.brands;
      }
    }
  } catch {
    // Fall through to the direct Supabase read below.
  }

  try {
    const supabase = getSupabaseBrowserClient();
    const { data, error } = await supabase.from("brands").select("*").order("name");

    if (!error && data && data.length > 0) {
      return data as Brand[];
    }
  } catch {
    // Fall through to local display-only defaults.
  }

  return defaultBrands.map((brand, index) => ({
    ...brand,
    id: `local-${index}`,
    created_at: new Date(0).toISOString()
  }));
}
