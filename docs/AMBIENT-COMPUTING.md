# Ambient computing
Core value: most things happen in the background; Ole sees a dashboard and only handles exceptions.
## Dashboard RPC (live in Supabase)
`dashboard_overview()` — SECURITY DEFINER, fixed search_path, EXECUTE only authenticated, requires auth email allowlist (37940048+olejorgenbakken@users.noreply.github.com), returns one row:
accounts, subscriptions, games, streaming, competitions, exceptions (bigint counts), recent_activity (jsonb [{label, at}]).
Counts aggregated server-side in Supabase (accounts status<>'deleted', active subscriptions, kept games, streaming subscriptions, entered competitions; exceptions = review queue confidence <0.6); recent_activity from sync_runs. Created and verified 2026-12-25: anon and non-allowlisted authenticated blocked. Frontend only renders.
## Automation thresholds
≥0.9 auto-apply · 0.6–0.9 auto-apply + activity log/undo · <0.6/conflict/irreversible → exceptions.
