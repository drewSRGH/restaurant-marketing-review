import Link from "next/link";
import { Plus, TrendingUp } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { MetricCard } from "@/components/MetricCard";
import { getSupabaseAdmin } from "@/lib/supabase";
import { scoreClassName, statusClassName } from "@/lib/status";
import type { Review } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = getSupabaseAdmin();
  let reviews: Review[] = [];

  if (supabase) {
    const { data } = await supabase
      .from("reviews")
      .select("*, submissions(*, brands(id, name))")
      .order("created_at", { ascending: false })
      .limit(20);
    reviews = (data ?? []) as Review[];
  }

  const averageScore = reviews.length
    ? Math.round(reviews.reduce((sum, review) => sum + review.score, 0) / reviews.length)
    : 0;

  const brandCounts = reviews.reduce<Record<string, number>>((counts, review) => {
    const brandName = review.submissions?.brands?.name ?? "Unknown";
    counts[brandName] = (counts[brandName] ?? 0) + 1;
    return counts;
  }, {});

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-ink">Dashboard</h1>
            <p className="mt-1 text-sm text-muted">Review proposed posts before they hit the feed.</p>
          </div>
          <Link href="/review/new" className="btn-primary">
            <Plus className="h-4 w-4" />
            New Review
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <MetricCard label="Average score" value={reviews.length ? averageScore : "—"} note="Across recent reviews" />
          <MetricCard label="Reviews" value={reviews.length} note="Latest 20 loaded" />
          <MetricCard label="Brands active" value={Object.keys(brandCounts).length} note="With saved reviews" />
        </div>

        {!supabase ? (
          <div className="panel p-5 text-sm text-muted">
            Connect Supabase environment variables to load live reviews. The app shell is ready.
          </div>
        ) : null}

        {reviews.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
            <section className="panel overflow-hidden">
              <div className="border-b border-line px-5 py-4">
                <h2 className="text-sm font-semibold text-ink">Recent reviews</h2>
              </div>
              <div className="divide-y divide-line">
                {reviews.map((review) => (
                  <Link
                    href={`/review/${review.id}`}
                    key={review.id}
                    className="grid gap-3 px-5 py-4 hover:bg-gray-50 md:grid-cols-[1fr_160px_110px]"
                  >
                    <div>
                      <div className="text-sm font-semibold text-ink">
                        {review.submissions?.original_headline || review.what_it_is_selling}
                      </div>
                      <div className="mt-1 text-xs text-muted">
                        {review.submissions?.brands?.name} · {review.submissions?.post_type}
                      </div>
                    </div>
                    <div className="flex items-center">
                      <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClassName(review.status)}`}>
                        {review.status}
                      </span>
                    </div>
                    <div className={`text-2xl font-semibold ${scoreClassName(review.score)}`}>{review.score}</div>
                  </Link>
                ))}
              </div>
            </section>

            <section className="panel p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                <TrendingUp className="h-4 w-4" />
                Reviews by brand
              </div>
              <div className="mt-5 space-y-4">
                {Object.entries(brandCounts).map(([brand, count]) => (
                  <div key={brand}>
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-ink">{brand}</span>
                      <span className="text-muted">{count}</span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-gray-100">
                      <div
                        className="h-2 rounded-full bg-ink"
                        style={{ width: `${Math.max(12, (count / reviews.length) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </AppShell>
  );
}
