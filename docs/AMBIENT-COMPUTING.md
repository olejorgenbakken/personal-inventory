# Ambient computing
Core value: most things happen in the background; Ole sees a dashboard and only handles exceptions.
## Needed RPC (not yet in Supabase)
`dashboard_overview()` — SECURITY DEFINER, fixed search_path, EXECUTE only authenticated, requires auth email allowlist (olejorgenbakken@gmail.com), returns one row:
accounts, subscriptions, games, streaming, competitions, exceptions (bigint counts), recent_activity (jsonb [{label, at}]).
Counts from existing tables; exceptions = pending low-confidence review items. Frontend degrades gracefully until it exists.
## Automation thresholds
≥0.9 auto-apply · 0.6–0.9 auto-apply + activity log/undo · <0.6/conflict/irreversible → exceptions.
