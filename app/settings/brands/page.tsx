import { AppShell } from "@/components/AppShell";
import { BrandSettingsClient } from "@/app/settings/brands/BrandSettingsClient";

export default function BrandSettingsPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Brand Rules</h1>
          <p className="mt-1 text-sm text-muted">Edit the voice and visual guidance used in AI reviews.</p>
        </div>
        <BrandSettingsClient />
      </div>
    </AppShell>
  );
}
