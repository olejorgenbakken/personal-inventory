# Personal Inventory

Private Gmail metadata review workspace built with React, TypeScript, Vite and Supabase.

## Local development

1. Use Node.js 20.19+ or 22.12+.
2. Copy .env.example to .env.local and fill in the Supabase URL and publishable key.
3. Run npm install, then npm run dev.

## Security

Only a Supabase publishable key belongs in this frontend. Never commit a secret/service-role key, Gmail refresh token or OAuth client secret. The private app_private schema must remain unexposed.

## Review API

The UI expects authenticated RPCs review_gmail_queue and decide_gmail_review. They are not created by this frontend scaffold. Implement and security-review them server-side before live review. The UI deliberately shows an API-not-ready state instead of querying private tables directly.
