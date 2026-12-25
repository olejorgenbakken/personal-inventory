# Data processing: Supabase first
Core rule (Ole): most data processing happens in Supabase, not in the frontend. Frontend = thin render + interaction; UI state only.
| Concern | Where |
|---|---|
| Aggregation/counts, classification, dedupe, enrichment | Postgres RPC/views, Edge Functions, pg_cron |
| Filtering, search, sorting, pagination | RPC parameters (`p_status`, `p_search`, `p_limit`, `p_offset`) |
| Validation/business rules, decision log, audit | RPC (`decide_gmail_review`) |
| Dashboard counts + recent activity | `dashboard_overview()` RPC |
| Rendering, tab/dialog/form state, current page | React |
| Locale formatting of a single value | React (presentation only) |
## Current contracts
- `review_gmail_queue(p_status, p_search, p_limit, p_offset)` — server filters/searches/sorts (newest first) and paginates; frontend sends intent, renders rows.
- `decide_gmail_review(p_inbox_id, p_decision, p_approved_type, p_note)` — server validates and writes only the decision log.
- `dashboard_overview()` — server aggregates counts and recent background activity.
## Next server-side shaping (when RPCs are next touched)
Add `total_count`/`has_more` to `review_gmail_queue` and display-ready `received_label`/`confidence_percent` columns, so the client needs no counting or derivation at all. Until then the client only formats single values for display and never aggregates fetched rows.
