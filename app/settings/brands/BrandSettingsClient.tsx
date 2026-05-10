"use client";

import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import type { Brand } from "@/lib/types";

type Drafts = Record<string, Pick<Brand, "brand_voice" | "do_say" | "dont_say" | "visual_style">>;

export function BrandSettingsClient() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [drafts, setDrafts] = useState<Drafts>({});
  const [savingId, setSavingId] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/brands")
      .then((response) => response.json())
      .then((payload) => {
        const loadedBrands = payload.brands ?? [];
        setBrands(loadedBrands);
        setDrafts(
          Object.fromEntries(
            loadedBrands.map((brand: Brand) => [
              brand.id,
              {
                brand_voice: brand.brand_voice,
                do_say: brand.do_say,
                dont_say: brand.dont_say,
                visual_style: brand.visual_style
              }
            ])
          )
        );
      });
  }, []);

  function updateDraft(brandId: string, field: keyof Drafts[string], value: string) {
    setDrafts((current) => ({
      ...current,
      [brandId]: {
        ...current[brandId],
        [field]: value
      }
    }));
  }

  async function saveBrand(brandId: string) {
    setMessage("");

    if (brandId.startsWith("local-")) {
      setMessage("Connect Supabase and run the seed SQL before editing brand rules.");
      return;
    }

    setSavingId(brandId);

    try {
      const response = await fetch(`/api/brands/${brandId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(drafts[brandId])
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Could not save brand rules.");
      }

      setBrands((current) => current.map((brand) => (brand.id === brandId ? payload.brand : brand)));
      setMessage("Brand rules saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save brand rules.");
    } finally {
      setSavingId("");
    }
  }

  return (
    <div className="space-y-5">
      {message ? (
        <div className="rounded-md border border-line bg-white px-4 py-3 text-sm text-muted">{message}</div>
      ) : null}

      {brands.map((brand) => {
        const draft = drafts[brand.id];

        if (!draft) return null;

        return (
          <section key={brand.id} className="panel">
            <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-ink">{brand.name}</h2>
                <p className="mt-1 text-xs text-muted">Rules used by the AI review prompt.</p>
              </div>
              <button className="btn-secondary" onClick={() => saveBrand(brand.id)} disabled={savingId === brand.id}>
                {savingId === brand.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save
              </button>
            </div>
            <div className="grid gap-4 p-5 lg:grid-cols-2">
              <label>
                <span className="field-label">Brand voice</span>
                <textarea
                  className="field-input min-h-32"
                  value={draft.brand_voice}
                  onChange={(event) => updateDraft(brand.id, "brand_voice", event.target.value)}
                />
              </label>
              <label>
                <span className="field-label">Do say</span>
                <textarea
                  className="field-input min-h-32"
                  value={draft.do_say}
                  onChange={(event) => updateDraft(brand.id, "do_say", event.target.value)}
                />
              </label>
              <label>
                <span className="field-label">Don't say</span>
                <textarea
                  className="field-input min-h-32"
                  value={draft.dont_say}
                  onChange={(event) => updateDraft(brand.id, "dont_say", event.target.value)}
                />
              </label>
              <label>
                <span className="field-label">Visual style</span>
                <textarea
                  className="field-input min-h-32"
                  value={draft.visual_style}
                  onChange={(event) => updateDraft(brand.id, "visual_style", event.target.value)}
                />
              </label>
            </div>
          </section>
        );
      })}
    </div>
  );
}
