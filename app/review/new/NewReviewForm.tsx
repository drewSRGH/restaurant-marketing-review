"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UploadCloud } from "lucide-react";
import { loadBrandsClient } from "@/lib/loadBrandsClient";
import { creativeBucket, getSupabaseBrowserClient } from "@/lib/supabaseBrowser";
import { postTypes, type Brand } from "@/lib/types";

type FormState = {
  brand_id: string;
  post_type: string;
  original_caption: string;
  original_headline: string;
  goal: string;
  target_audience: string;
  offer: string;
};

const initialState: FormState = {
  brand_id: "",
  post_type: postTypes[0],
  original_caption: "",
  original_headline: "",
  goal: "",
  target_audience: "",
  offer: ""
};

export function NewReviewForm() {
  const router = useRouter();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [form, setForm] = useState<FormState>(initialState);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadBrandsClient()
      .then((loadedBrands) => {
        setBrands(loadedBrands);
        setForm((current) => ({ ...current, brand_id: loadedBrands[0]?.id ?? "" }));
      })
      .catch(() => setError("Could not load brand rules."));
  }, []);

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const selectedBrand = useMemo(
    () => brands.find((brand) => brand.id === form.brand_id),
    [brands, form.brand_id]
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!file) {
      setError("Upload a screenshot before analyzing.");
      return;
    }

    if (form.brand_id.startsWith("local-")) {
      setError("The app is showing fallback brand names, not real Supabase brands. Check Netlify env vars for NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, then redeploy.");
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = getSupabaseBrowserClient();
      const extension = file.name.split(".").pop() || "png";
      const filePath = `submissions/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage.from(creativeBucket).upload(filePath, file, {
        cacheControl: "3600",
        upsert: false
      });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { data: publicUrlData } = supabase.storage.from(creativeBucket).getPublicUrl(filePath);
      const imageUrl = publicUrlData.publicUrl;

      const submissionResponse = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          image_url: imageUrl,
          created_by: "internal"
        })
      });

      const submissionPayload = await submissionResponse.json();

      if (!submissionResponse.ok) {
        throw new Error(submissionPayload.error ?? "Could not create submission.");
      }

      const analyzeResponse = await fetch("/api/reviews/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submission_id: submissionPayload.submission.id })
      });

      const analyzePayload = await analyzeResponse.json();

      if (!analyzeResponse.ok) {
        throw new Error(analyzePayload.error ?? "Analysis failed.");
      }

      router.push(`/review/${analyzePayload.review.id}`);
      router.refresh();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function updateField(name: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 xl:grid-cols-[1fr_420px]">
      <div className="space-y-6">
        <section className="panel p-5">
          <h2 className="text-sm font-semibold text-ink">Post setup</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label>
              <span className="field-label">Brand</span>
              <select
                className="field-input"
                value={form.brand_id}
                onChange={(event) => updateField("brand_id", event.target.value)}
                required
              >
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="field-label">Post type</span>
              <select
                className="field-input"
                value={form.post_type}
                onChange={(event) => updateField("post_type", event.target.value)}
                required
              >
                {postTypes.map((postType) => (
                  <option key={postType} value={postType}>
                    {postType}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <section className="panel p-5">
          <h2 className="text-sm font-semibold text-ink">Copy and context</h2>
          <div className="mt-5 space-y-4">
            <label>
              <span className="field-label">Proposed headline</span>
              <input
                className="field-input"
                value={form.original_headline}
                onChange={(event) => updateField("original_headline", event.target.value)}
                placeholder="Example: Brisket family packs are back"
              />
            </label>

            <label>
              <span className="field-label">Proposed caption</span>
              <textarea
                className="field-input min-h-28"
                value={form.original_caption}
                onChange={(event) => updateField("original_caption", event.target.value)}
                placeholder="Paste the proposed caption here."
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-3">
              <label>
                <span className="field-label">Goal</span>
                <input
                  className="field-input"
                  value={form.goal}
                  onChange={(event) => updateField("goal", event.target.value)}
                  placeholder="Drive catering leads"
                />
              </label>
              <label>
                <span className="field-label">Target audience</span>
                <input
                  className="field-input"
                  value={form.target_audience}
                  onChange={(event) => updateField("target_audience", event.target.value)}
                  placeholder="Local families"
                />
              </label>
              <label>
                <span className="field-label">Offer or promotion</span>
                <input
                  className="field-input"
                  value={form.offer}
                  onChange={(event) => updateField("offer", event.target.value)}
                  placeholder="$10 off catering"
                />
              </label>
            </div>
          </div>
        </section>
      </div>

      <aside className="space-y-6">
        <section className="panel p-5">
          <h2 className="text-sm font-semibold text-ink">Creative screenshot</h2>
          <label className="mt-5 flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center hover:bg-gray-100">
            {preview ? (
              <img src={preview} alt="Creative preview" className="max-h-[420px] rounded-md object-contain" />
            ) : (
              <>
                <UploadCloud className="h-8 w-8 text-muted" />
                <span className="mt-3 text-sm font-medium text-ink">Upload screenshot</span>
                <span className="mt-1 text-xs text-muted">PNG, JPG, or WebP</span>
              </>
            )}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              required
            />
          </label>
        </section>

        {selectedBrand ? (
          <section className="panel p-5">
            <h2 className="text-sm font-semibold text-ink">{selectedBrand.name} voice</h2>
            <p className="mt-3 text-sm leading-6 text-muted">{selectedBrand.brand_voice}</p>
          </section>
        ) : null}

        {error ? <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}

        <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {isSubmitting ? "Analyzing Post" : "Analyze Post"}
        </button>
      </aside>
    </form>
  );
}
