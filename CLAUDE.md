# AI Use-Case Tracker

Employees log how they use AI at work; a manager reviews the entries and sees hours saved.
Graded pass/fail on the live Netlify link.

## Stack
Vite + React + React Router, supabase-js, Tailwind CSS. Supabase (Auth + Postgres with RLS). Hosted on Netlify.

## Folder structure
- `src/pages/` one file per route
- `src/components/` shared UI
- `src/lib/` Supabase client, auth context, constants, dashboard calculations
- `supabase/migrations/` schema, triggers, RLS policies
- `supabase/seed.sql` sample data
- `tests/` database rule tests and calculation tests
- `public/_redirects` SPA fallback for Netlify
- `.claude/skills/` custom skills

## Tables (do not rename)
`departments`, `profiles`, `use_cases`

## Commands
- `npm install`
- `npm run dev` local app (needs `.env`, see `.env.example`)
- `npm test` database rules (in-memory Postgres) and calculations
- `npm run build` production build

## Rules
- Security lives in the database. Every table has RLS; hiding a button is not security.
- Only the anon (publishable) key in the frontend. Never commit or use the service_role key.
- Never commit `.env`.
- Every schema change is a new file in `supabase/migrations/` with a test in `tests/`.
- One branch per feature (`feature/...`), merged into `main` through a pull request. `main` stays deployable.
- Run `npm test` and `npm run build` before committing.
