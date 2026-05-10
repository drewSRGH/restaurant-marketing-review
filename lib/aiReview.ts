import OpenAI from "openai";
import { z } from "zod";
import type { Brand, ReviewPayload, Submission } from "@/lib/types";

const captionOptionsSchema = z.object({
  clean_simple: z.string(),
  emotional_story_driven: z.string(),
  aggressive_attention_grabbing: z.string()
});

const reviewSchema = z.object({
  score: z.number().int().min(0).max(100),
  status: z.enum(["Approved", "Needs Work", "Do Not Post"]),
  diagnosis: z.string(),
  what_it_is_selling: z.string(),
  offer_clarity: z.string(),
  visual_feedback: z.string(),
  caption_feedback: z.string(),
  top_improvements: z.array(z.string()).length(5),
  headline_options: z.array(z.string()).length(10),
  caption_options: captionOptionsSchema,
  cta_options: z.array(z.string()).min(3).max(8),
  creative_edit_prompt: z.string(),
  avoid_notes: z.string()
});

export type AnalyzeInput = {
  brand: Brand;
  submission: Submission;
};

export async function analyzeMarketingPost({ brand, submission }: AnalyzeInput): Promise<ReviewPayload> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is required for AI analysis.");
  }

  const client = new OpenAI({ apiKey });
  const model = process.env.OPENAI_REVIEW_MODEL ?? "gpt-4o";

  const response = await client.chat.completions.create({
    model,
    response_format: { type: "json_object" },
    temperature: 0.7,
    messages: [
      {
        role: "system",
        content:
          "You are a brutally practical restaurant marketing director. You understand Facebook ads, organic social, Instagram, local restaurants, food photography, event marketing, catering, and conversion-focused copywriting. Be direct, specific, and useful. Prefer short, punchy, human copy. Never write generic AI-sounding copy."
      },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: buildPrompt(brand, submission)
          },
          {
            type: "image_url",
            image_url: {
              url: submission.image_url,
              detail: "high"
            }
          }
        ]
      }
    ]
  });

  const content = response.choices[0]?.message.content;

  if (!content) {
    throw new Error("AI model returned an empty response.");
  }

  const parsedJson = JSON.parse(content);
  const parsedReview = reviewSchema.parse(parsedJson);

  return {
    ...parsedReview,
    raw_ai_response: parsedJson
  };
}

function buildPrompt(brand: Brand, submission: Submission) {
  return `
Analyze this proposed restaurant marketing post or ad screenshot.

Return ONLY valid JSON with these exact keys:
{
  "score": number from 0 to 100,
  "status": "Approved" | "Needs Work" | "Do Not Post",
  "diagnosis": string,
  "what_it_is_selling": string,
  "offer_clarity": string,
  "visual_feedback": string,
  "caption_feedback": string,
  "top_improvements": [exactly 5 strings],
  "headline_options": [exactly 10 strings],
  "caption_options": {
    "clean_simple": string,
    "emotional_story_driven": string,
    "aggressive_attention_grabbing": string
  },
  "cta_options": [3 to 8 strings],
  "creative_edit_prompt": string,
  "avoid_notes": string
}

Evaluate:
- Scroll-stopping power
- Food/product clarity
- Offer clarity
- Local relevance
- Emotional pull
- Craveability
- Brand consistency
- Caption strength
- Headline strength
- CTA strength
- Whether the post has a reason to exist
- Whether it looks too designed, too bland, too AI-generated, or too generic

Brand:
${brand.name}

Brand voice:
${brand.brand_voice}

Do say:
${brand.do_say}

Don't say:
${brand.dont_say}

Visual style:
${brand.visual_style}

Post type:
${submission.post_type}

Proposed headline:
${submission.original_headline || "None provided"}

Proposed caption:
${submission.original_caption || "None provided"}

Goal:
${submission.goal || "None provided"}

Target audience:
${submission.target_audience || "None provided"}

Offer or promotion:
${submission.offer || "None provided"}

Rules:
- Be specific to what is visible in the screenshot.
- Do not praise weak work just to be nice.
- Do not use emojis unless the brand rules clearly allow it.
- Avoid hashtags unless they are truly necessary.
- The 10 headlines must be usable as ad headlines or social hooks.
- The 3 captions must sound different from each other and match the brand.
- The creative edit prompt should be written for a future image editing or design pass.
- Avoid_notes should explain how to keep the post from looking AI-generated or generic.
`;
}
