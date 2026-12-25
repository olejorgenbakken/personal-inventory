# Personal Inventory

Private Gmail metadata review workspace built with React, TypeScript, Vite and Supabase.

## Local development

1. Use Node.js 20.19+ or 22.12+.
2. Copy `.env.example` to `.env.local` and fill in the Supabase URL and publishable key.
3. Run `npm install`, then `npm run dev`.

## Security model

- The browser uses only the Supabase publishable key. Never put a secret/service-role key, Gmail refresh token or OAuth client secret in frontend code or environment variables exposed to Vite.
- The private `app_private` schema must remain unavailable to browser clients. The frontend must not query its tables directly.
- Both review RPCs are intended for authenticated sessions and enforce the allowlisted account `37940048+olejorgenbakken@users.noreply.github.com`. Anonymous execution is not granted.
- Magic-link sign-in uses `shouldCreateUser: false`; the frontend must not provision new accounts.
- SSO: Google and GitHub via Supabase Auth (`signInWithOAuth`, redirect to site origin). Providers must be enabled in Supabase Dashboard → Authentication → Providers with their OAuth client ID/secret (server-side only), and redirect URLs allowlisted in Authentication → URL Configuration: production `https://personal-inventory-sepia.vercel.app`, preview `https://personal-inventory-git-feat-gmail-review-frontend-oj-4a6b.vercel.app` (plus `https://*-oj-4a6b.vercel.app/**` if wildcard previews are wanted), and `http://localhost:5173`. Provider callback URL is `https://ltmvtfwthmztbehpvgyn.supabase.co/auth/v1/callback`. The RPC email allowlist remains authoritative regardless of sign-in method.
- Gmail and Calendar synchronization are separate and remain disabled until explicitly configured.

## Review API

The backend review RPCs are deployed and tested. The frontend calls them through Supabase PostgREST using the logged-in user's session.

### `review_gmail_queue(p_status, p_search, p_limit, p_offset)`

Returns review-queue metadata only. The UI consumes these fields:

| Field | Purpose |
| --- | --- |
| `inbox_id` | Stable identifier used when recording a decision |
| `sender`, `subject`, `received_at` | Message metadata displayed in the queue |
| `classification`, `confidence`, `rationale` | Suggested classification and its explanation |
| `decision`, `approved_type` | Existing review state and approved inventory type |

The UI sends the selected status (`pending`, `approved`, `rejected`, `deferred`, or `all`), an optional search string, and pagination parameters (currently 50 rows from offset 0).

### `decide_gmail_review(p_inbox_id, p_decision, p_approved_type, p_note)`

Records a review decision in the decision log only. It does not create or modify inventory records. The UI sends the inbox identifier, decision, an approved type only for approvals (`travel`, `ticket`, or `subscription`), and an optional note.

### Operational boundary

The RPCs expose only the metadata needed for review and the decision-log write operation. They do not expose message bodies or attachments and do not start Gmail/Calendar synchronization. Keep the server-side account allowlist and grants authoritative; frontend checks are not an authorization boundary.

If an RPC call fails, the UI displays an API error state rather than falling back to direct access to private tables.
