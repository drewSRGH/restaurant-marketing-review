import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Section } from "@/components/Section";
import { getSupabaseAdmin } from "@/lib/supabase";
import { scoreClassName, statusClassName } from "@/lib/status";
import type { Review } from "@/lib/types";

export default async function ReviewDetailPage({ params }: { params: { id: string } }) {
  const supabase = getSupabaseAdmin();
  let review: Review | null = null;

  if (supabase) {
    const { data } = await supabase
      .from("reviews")
      .select("*, submissions(*, brands(*))")
      .eq("id", params.id)
      .single();
    review = data as Review | null;
  }

  if (!review) {
    return (
      <AppShell>
        <div className="mx-auto max-w-4xl">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
          <div className="panel mt-6 p-8 text-sm text-muted">
            Review not found. Connect Supabase or choose a saved review from the dashboard.
          </div>
        </div>
      </AppShell>
    );
  }

  const submission = review.submissions;
  const brandName = submission?.brands?.name ?? "Unknown brand";
  const captions = review.caption_options;

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Link>

        <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
          <aside className="space-y-6">
            <section className="panel overflow-hidden">
              <div className="border-b border-line px-5 py-4">
                <h1 className="text-sm font-semibold text-ink">Creative</h1>
              </div>
              {submission?.image_url ? (
                <img src={submission.image_url} alt="Uploaded creative" className="w-full bg-gray-100 object-contain" />
              ) : null}
            </section>

            <Section title="Original post">
              <div className="space-y-4 text-sm">
                <div>
                  <div className="font-medium text-ink">Brand</div>
                  <div className="mt-1 text-muted">{brandName}</div>
                </div>
                <div>
                  <div className="font-medium text-ink">Post type</div>
                  <div className="mt-1 text-muted">{submission?.post_type}</div>
                </div>
                <div>
                  <div className="font-medium text-ink">Headline</div>
                  <div className="mt-1 text-muted">{submission?.original_headline || "None provided"}</div>
                </div>
                <div>
                  <div className="font-medium text-ink">Caption</div>
                  <div className="mt-1 whitespace-pre-wrap leading-6 text-muted">
                    {submission?.original_caption || "None provided"}
                  </div>
                </div>
              </div>
            </Section>
          </aside>

          <div className="space-y-6">
            <section className="panel p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="text-sm font-medium text-muted">{brandName}</div>
                  <h1 className="mt-2 text-2xl font-semibold text-ink">{review.what_it_is_selling}</h1>
                  <p className="mt-3 max-w-3xl text-sm leading-6 text-muted">{review.diagnosis}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${statusClassName(review.status)}`}>
                    {review.status}
                  </span>
                  <div className={`text-5xl font-semibold ${scoreClassName(review.score)}`}>{review.score}</div>
                </div>
              </div>
            </section>

            <div className="grid gap-6 lg:grid-cols-2">
              <Section title="Offer clarity">
                <p className="text-sm leading-6 text-muted">{review.offer_clarity}</p>
              </Section>
              <Section title="Visual feedback">
                <p className="text-sm leading-6 text-muted">{review.visual_feedback}</p>
              </Section>
            </div>

            <Section title="Top improvements">
              <ul className="space-y-3">
                {review.top_improvements.map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-6 text-muted">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Section>

            <Section title="Caption feedback">
              <p className="text-sm leading-6 text-muted">{review.caption_feedback}</p>
            </Section>

            <div className="grid gap-6 lg:grid-cols-2">
              <Section title="Better headlines">
                <ol className="space-y-2">
                  {review.headline_options.map((headline, index) => (
                    <li key={`${headline}-${index}`} className="text-sm leading-6 text-muted">
                      <span className="mr-2 font-semibold text-ink">{index + 1}.</span>
                      {headline}
                    </li>
                  ))}
                </ol>
              </Section>

              <Section title="CTA options">
                <div className="flex flex-wrap gap-2">
                  {review.cta_options.map((cta) => (
                    <span key={cta} className="rounded-full border border-line bg-gray-50 px-3 py-1.5 text-sm font-medium text-ink">
                      {cta}
                    </span>
                  ))}
                </div>
              </Section>
            </div>

            <Section title="Rewritten captions">
              <div className="grid gap-4 lg:grid-cols-3">
                <CaptionCard title="Clean/simple" body={captions.clean_simple} />
                <CaptionCard title="Emotional/story-driven" body={captions.emotional_story_driven} />
                <CaptionCard title="Aggressive/attention-grabbing" body={captions.aggressive_attention_grabbing} />
              </div>
            </Section>

            <div className="grid gap-6 lg:grid-cols-2">
              <Section title="Creative edit prompt">
                <p className="whitespace-pre-wrap text-sm leading-6 text-muted">{review.creative_edit_prompt}</p>
              </Section>
              <Section title="Avoid notes">
                <p className="text-sm leading-6 text-muted">{review.avoid_notes}</p>
              </Section>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function CaptionCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-lg border border-line bg-gray-50 p-4">
      <div className="text-sm font-semibold text-ink">{title}</div>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted">{body}</p>
    </div>
  );
}
