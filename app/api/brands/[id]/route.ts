import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAdmin } from "@/lib/supabase";

const brandUpdateSchema = z.object({
  brand_voice: z.string().min(1),
  do_say: z.string().min(1),
  dont_say: z.string().min(1),
  visual_style: z.string().min(1)
});

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return NextResponse.json({ error: "Supabase server environment variables are missing." }, { status: 500 });
  }

  const body = brandUpdateSchema.parse(await request.json());

  const { data, error } = await supabase
    .from("brands")
    .update(body)
    .eq("id", params.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ brand: data });
}
