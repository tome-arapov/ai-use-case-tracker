---
name: new-dashboard-card
description: Add a number or table to the manager dashboard following this project's conventions. Use when asked to show a new metric on the dashboard.
---

# Add a dashboard card

1. **Calculate** in `src/lib/stats.js`: extend `dashboardStats(useCases)`. Keep it a pure function, with no Supabase calls.
   - Hours saved count only use cases with status `In use`.
   - Convert `hours_saved_per_week` with `Number()` before adding.
   - If the metric needs a new column or join, add it to the `select` in `src/pages/Dashboard.jsx`.
2. **Test** in `tests/stats.test.js`: add the expected value for the sample rows, and cover the empty list.
3. **Show** it in `src/pages/Dashboard.jsx`: use `<Stat>` for one number, `<Table>` for a list. The title must say which rows are counted.
4. **Verify**: `npm test` and `npm run build`.

Access stays enforced by RLS: never add a key or a policy that lets employees read other people's rows.
