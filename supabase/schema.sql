create extension if not exists "pgcrypto";

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  brand_voice text not null,
  do_say text not null,
  dont_say text not null,
  visual_style text not null,
  created_at timestamp with time zone not null default now()
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete restrict,
  post_type text not null,
  image_url text not null,
  original_caption text,
  original_headline text,
  goal text,
  target_audience text,
  offer text,
  created_by text,
  created_at timestamp with time zone not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  score integer not null check (score >= 0 and score <= 100),
  status text not null check (status in ('Approved', 'Needs Work', 'Do Not Post')),
  diagnosis text not null,
  what_it_is_selling text not null,
  offer_clarity text not null,
  visual_feedback text not null,
  caption_feedback text not null,
  top_improvements jsonb not null default '[]'::jsonb,
  headline_options jsonb not null default '[]'::jsonb,
  caption_options jsonb not null default '{}'::jsonb,
  cta_options jsonb not null default '[]'::jsonb,
  creative_edit_prompt text not null,
  avoid_notes text not null,
  raw_ai_response jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone not null default now()
);

create table if not exists public.winning_examples (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete cascade,
  image_url text,
  caption text,
  headline text,
  platform text,
  spend numeric,
  results text,
  notes text,
  created_at timestamp with time zone not null default now()
);

create index if not exists submissions_brand_id_idx on public.submissions(brand_id);
create index if not exists submissions_created_at_idx on public.submissions(created_at desc);
create index if not exists reviews_submission_id_idx on public.reviews(submission_id);
create index if not exists reviews_created_at_idx on public.reviews(created_at desc);
create index if not exists winning_examples_brand_id_idx on public.winning_examples(brand_id);

alter table public.brands enable row level security;
alter table public.submissions enable row level security;
alter table public.reviews enable row level security;
alter table public.winning_examples enable row level security;

drop policy if exists "Allow anon read brands" on public.brands;
create policy "Allow anon read brands"
  on public.brands for select
  to anon
  using (true);

drop policy if exists "Allow anon read reviews" on public.reviews;
create policy "Allow anon read reviews"
  on public.reviews for select
  to anon
  using (true);

drop policy if exists "Allow anon read submissions" on public.submissions;
create policy "Allow anon read submissions"
  on public.submissions for select
  to anon
  using (true);

drop policy if exists "Allow anon create submissions" on public.submissions;
create policy "Allow anon create submissions"
  on public.submissions for insert
  to anon
  with check (true);

-- The app's server routes use SUPABASE_SERVICE_ROLE_KEY for privileged writes.
-- Add stricter authenticated policies when login is introduced.

insert into public.brands (name, brand_voice, do_say, dont_say, visual_style)
values
  (
    'Assembly',
    'Modern American tavern in Mason, Michigan. Voice: confident but not cocky, simple, direct, grounded, premium-approachable. No fluff. No generic marketing language. No emojis. No hashtags unless truly necessary. Core themes: hard work, no shortcuts, doing things the right way, pride in process, local Mason connection, approachable quality.',
    'The right way takes work. No shortcuts. No corners cut. Modern public house. Burgers, steak frites, fish and chips, cocktails. Just done right. More approachable than a chop house. Same attention to detail, just not as formal.',
    'Avoid sounding pretentious, luxury-hotel-ish, overly clever, or AI-polished.',
    'Clean, grounded, quality-forward, premium-approachable food and tavern visuals. Polished but not precious.'
  ),
  (
    'Saddleback BBQ',
    'Voice: craveable, direct, casual, local, generous, food-first. Focus on smoked meats, catering, big portions, family meals, events, and convenience. Should sound human and local, not corporate.',
    'Lead with smoked meats, big portions, catering convenience, family meals, events, and food details people can picture.',
    'Avoid overly polished copy, fake excitement, generic BBQ cliches, and corporate restaurant language.',
    'Food-first, warm, smoky, generous, practical. Meats and sides should be clear, abundant, and craveable.'
  ),
  (
    'Coach''s Pub & Grill',
    'Voice: local sports bar/pub energy, casual, busy, fun, straightforward. Focus on burgers, pizza, drinks, patio, events, specials, sports, and regulars. Should feel like a real local place with energy.',
    'Keep it direct, social, local, energetic, and easy to act on. Mention sports, specials, patio, regulars, drinks, burgers, and pizza when relevant.',
    'Avoid sounding like a chain restaurant, overproduced ad copy, or polished national-brand language.',
    'Lively, casual, pub-forward. Food, drinks, sports, events, specials, and patio energy should be immediately obvious.'
  ),
  (
    'Slice by Saddleback',
    'Voice: pizza-forward, casual, fun, but still simple and direct. Focus on craveability, convenience, lunch, families, catering, and events.',
    'Lead with pizza, cheese, crust, lunch, family ordering, convenience, catering, and parties.',
    'Avoid trying to sound too premium or too fancy.',
    'Bright, pizza-forward, casual, practical. Cheese pulls, crust, slice detail, and ordering clarity matter.'
  )
on conflict (name) do update
set
  brand_voice = excluded.brand_voice,
  do_say = excluded.do_say,
  dont_say = excluded.dont_say,
  visual_style = excluded.visual_style;
