import Link from "next/link";
import { Sparkles } from "lucide-react";

export function EmptyState() {
  return (
    <div className="panel flex min-h-[320px] flex-col items-center justify-center px-6 py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gray-100 text-ink">
        <Sparkles className="h-5 w-5" />
      </div>
      <h2 className="mt-4 text-lg font-semibold text-ink">No reviews yet</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted">
        Upload a proposed post or ad to get practical feedback, better copy, and a clear score before it goes live.
      </p>
      <Link href="/review/new" className="btn-primary mt-5">
        New Review
      </Link>
    </div>
  );
}
