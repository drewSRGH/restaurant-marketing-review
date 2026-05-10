# Restaurant Marketing Review

Internal Next.js app for reviewing proposed restaurant social posts and ads with multimodal AI.

## What is included

- Dashboard with recent reviews, average score, and brand activity
- New review flow with brand, post type, screenshot upload, caption, headline, goal, audience, and offer
- Review detail page with score, status, diagnosis, improvements, headline options, caption rewrites, CTAs, and creative edit prompt
- Editable brand voice rules
- Supabase schema and seed data for the four restaurant brands
- Supabase Storage upload path for creative screenshots
- OpenAI multimodal analysis route that returns and saves structured JSON

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` from `.env.example` and fill in:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SUPABASE_CREATIVE_BUCKET=marketing-creatives
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
OPENAI_REVIEW_MODEL=gpt-4o
```

3. In Supabase SQL editor, run:

```bash
supabase/schema.sql
supabase/storage.sql
```

4. Start the app:

```bash
npm run dev
```

Open `http://localhost:3000/dashboard`.

## Deployment

The app is compatible with Vercel or Netlify. Add the same environment variables in the deployment project. The OpenAI key and Supabase service role key must remain server-side only.
