import { NextResponse } from "next/server";
import { z } from "zod";
import { analyzeMarketingPost } from "@/lib/aiReview";
import { getSupabaseAdmin } from "@/lib/supabase";

const analyzeSchema = z.object({
  submission_id: z.string().uuid()
});

export async function POST(request: Request) {
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return NextResponse.json({ error: "Supabase server environment variables are missing." }, { status: 500 });
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: "OPENAI_API_KEY is missing. Add it to your deployment environment." }, { status: 500 });
  }

  const { submission_id } = analyzeSchema.parse(await request.json());

  const { data: submission, error: submissionError } = await supabase
    .from("submissions")
    .select("*, brands(*)")
    .eq("id", submission_id)
    .single();

  if (submissionError || !submission || !submission.brands) {
    return NextResponse.json({ error: submissionError?.message ?? "Submission not found." }, { status: 404 });
  }

  try {
    const reviewPayload = await analyzeMarketingPost({
      brand: submission.brands,
      submission
    });

    const { data: review, error: reviewError } = await supabase
      .from("reviews")
      .insert({
        submission_id,
        ...reviewPayload
      })
      .select("*, submissions(*, brands(id, name))")
      .single();

    if (reviewError) {
      return NextResponse.json({ error: reviewError.message }, { status: 500 });
    }

    return NextResponse.json({ review });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Analysis failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
