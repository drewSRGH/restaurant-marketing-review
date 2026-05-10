import { AppShell } from "@/components/AppShell";
import { NewReviewForm } from "@/app/review/new/NewReviewForm";

export default function NewReviewPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-ink">New Review</h1>
          <p className="mt-1 text-sm text-muted">Upload a post screenshot and get direct feedback before publishing.</p>
        </div>
        <NewReviewForm />
      </div>
    </AppShell>
  );
}
