export const brands = [
  "Saddleback BBQ",
  "Coach's Pub & Grill",
  "Slice by Saddleback",
  "Assembly"
] as const;

export const postTypes = [
  "Organic Facebook Post",
  "Facebook Ad",
  "Instagram Post",
  "Event Post",
  "Catering Post",
  "Menu Item Post"
] as const;

export type ReviewStatus = "Approved" | "Needs Work" | "Do Not Post";

export type Brand = {
  id: string;
  name: string;
  brand_voice: string;
  do_say: string;
  dont_say: string;
  visual_style: string;
  created_at: string;
};

export type Submission = {
  id: string;
  brand_id: string;
  post_type: string;
  image_url: string;
  original_caption: string | null;
  original_headline: string | null;
  goal: string | null;
  target_audience: string | null;
  offer: string | null;
  created_by: string | null;
  created_at: string;
  brands?: Pick<Brand, "id" | "name"> | null;
};

export type CaptionOptions = {
  clean_simple: string;
  emotional_story_driven: string;
  aggressive_attention_grabbing: string;
};

export type Review = {
  id: string;
  submission_id: string;
  score: number;
  status: ReviewStatus;
  diagnosis: string;
  what_it_is_selling: string;
  offer_clarity: string;
  visual_feedback: string;
  caption_feedback: string;
  top_improvements: string[];
  headline_options: string[];
  caption_options: CaptionOptions;
  cta_options: string[];
  creative_edit_prompt: string;
  avoid_notes: string;
  raw_ai_response: unknown;
  created_at: string;
  submissions?: Submission | null;
};

export type ReviewPayload = Omit<Review, "id" | "submission_id" | "created_at" | "submissions">;
