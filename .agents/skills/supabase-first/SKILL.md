---
name: supabase-first
description: Most data processing happens in Supabase, not the frontend. Use for every data feature.
---

# Supabase-first data processing — core rule

Ole's rule: the vast majority of data processing happens in Supabase. The frontend is a thin render + interaction layer.

## In Supabase (Postgres RPC/views, Edge Functions, pg_cron)

- Aggregation, counts, classification, dedupe, enrichment, joining, filtering, searching, sorting, pagination (limit/offset or cursor), confidence thresholds and auto-apply decisions.
- Validation and business rules on writes; decision logs and audit/activity history.
- Display-ready shaping where practical (labels, percentages, relative dates) so the client does not re-derive meaning.
- Background/scheduled work: sync, classification and updates run server-side, idempotently (see ambient-computing skill).

## In the frontend (only)

- Render server-shaped data; hold UI state only (selected tab/item, form input, dialog open, current page).
- Pass user intent as RPC parameters (status, search text, limit, offset, decision) — never fetch a broad set and filter/sort/count/group it client-side.
- Presentation formatting only (locale date/number rendering of a single value). No business logic, no derived totals, no client-side joins.

## RPC contract rules

- One RPC per screen/use-case returning exactly what the screen renders; SECURITY DEFINER, fixed search_path, authenticated + email allowlist, metadata-only where applicable.
- Paginate server-side; return total_count/has_more from Postgres when the UI needs them instead of counting rows in the client.
- If a computation is missing server-side, add/extend the RPC (document it in docs/ARCHITECTURE.md) rather than computing it in React.

## Check before shipping

Grep the diff for client-side filter/sort/reduce/group/count over fetched data. Each hit either moves to an RPC parameter/column or is justified as pure presentation.
