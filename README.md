# Research Gym

A paper reading supervision app built with React, Vite, Tailwind CSS, React Router, and Supabase.

## Local Scripts

```bash
npm install
npm run dev
npm run build
```

## Supabase Setup

1. Create a Supabase project.
2. Open Supabase Dashboard > SQL Editor.
3. Run the SQL in `supabase/schema.sql`.
4. Copy `.env.example` to `.env.local`.
5. Fill in:

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```

6. Restart the dev server:

```bash
npm run dev
```

## Auth Notes

- The app uses Supabase Auth email/password login.
- The SQL enables Row Level Security so each user can only access their own papers, daily logs, and settings.
- The anon key is safe to expose in a Vite frontend as long as Row Level Security stays enabled.

## Deploy

Build the app and deploy the `dist` folder to Vercel, Netlify, Cloudflare Pages, GitHub Pages, or any static hosting service.

Remember to add the same environment variables in the hosting platform.
