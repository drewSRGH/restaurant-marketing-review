import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { defaultBrands } from "@/lib/brandDefaults";

export async function GET() {
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return NextResponse.json({
      brands: defaultBrands.map((brand, index) => ({
        ...brand,
        id: `local-${index}`,
        created_at: new Date(0).toISOString()
      }))
    });
  }

  const { data, error } = await supabase.from("brands").select("*").order("name");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ brands: data ?? [] });
}
