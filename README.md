# AI Use-Case Tracker

Employees log how they use AI at work. A manager reviews the entries and sees hours saved per week.

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env` and fill in the Supabase URL and anon (publishable) key.
3. `npm run dev`

## Set up Supabase (once)
1. Create a project.
2. Authentication → Sign In / Providers → Email: turn off **Confirm email**.
3. Connect the GitHub integration (Deploy to production, branch `main`), which applies `supabase/migrations/` on merge.
   Without it, run the migration in the SQL editor. Then run `supabase/seed.sql` there (never deployed automatically).
4. Authentication → Users → Add user: the demo manager from `src/lib/constants.js`, with auto-confirm on.
5. Table editor → `profiles`: set that row's `role` to `manager` and `full_name` to `Demo Manager`.
6. Authentication → URL Configuration: set Site URL to the Netlify URL.

## Deploy
Import the repository in Netlify and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables.
Merges into `main` deploy automatically.

## Tests
`npm test` runs the database security rules (in-memory Postgres) and the dashboard calculations.
