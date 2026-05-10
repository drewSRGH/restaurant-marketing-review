import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAdmin } from "@/lib/supabase";

const submissionSchema = z.object({
  brand_id: z.string().uuid(),
  post_type: z.string().min(1),
  image_url: z.string().url(),
  original_caption: z.string().optional().nullable(),
  original_headline: z.string().optional().nullable(),
  goal: z.string().optional().nullable(),
  target_audience: z.string().optional().nullable(),
  offer: z.string().optional().nullable(),
  created_by: z.string().optional().nullable()
});

export async function POST(request: Request) {
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return NextResponse.json({ error: "Supabase server environment variables are missing." }, { status: 500 });
  }

  const body = submissionSchema.parse(await request.json());

  const { data, error } = await supabase
    .from("submissions")
    .insert(body)
    .select("*, brands(id, name)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ submission: data });
}
