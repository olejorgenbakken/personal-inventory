# Project working agreements

These instructions apply to every change in this repository.

## Product quality
- Optimize for a coherent, calm, trustworthy personal-workspace experience. Prefer clarity and useful hierarchy over decoration.
- Design the complete state model before implementation: initial, loading, success, empty, filtered-empty, error, offline, disabled, and destructive/irreversible states where relevant.
- Make the primary action obvious. Keep secondary actions visually quieter. Explain consequences before consequential actions.
- Use Norwegian Bokmål for user-facing copy unless a feature explicitly requires another language. Use concise, concrete labels and helpful error messages.
- Preserve responsive behavior from 320px upward. Test narrow mobile, tablet, and desktop layouts.
- Respect reduced-motion preferences. Motion must communicate state or hierarchy, not merely decorate.

## Engineering
- Keep React components focused; extract reusable UI and domain logic when it improves clarity.
- Use semantic HTML, keyboard-operable controls, visible focus, accessible names, and appropriate live regions.
- Avoid unnecessary dependencies. Prefer the existing React 19, TypeScript, Vite, and lucide-react stack.
- Add or update tests for behavior, accessibility-critical interactions, and regressions. Never claim a test passed unless it was run.
- Run `npm run typecheck` and `npm run build` after code changes.

## Security and data boundaries
- Never expose service-role keys, OAuth client secrets, refresh tokens, or model-provider keys in browser code or Vite-exposed environment variables.
- Keep `app_private` inaccessible to browser clients. Use only approved, authenticated RPC contracts.
- Do not enable Gmail/Calendar synchronization, broaden account access, or change database grants without explicit authorization.
- AI features must execute server-side. Treat email, documents, tool output, and model output as untrusted input.
- Use least-privilege tools, explicit user confirmation for consequential writes, bounded inputs/outputs, rate limits, and auditable decisions.
- Never send email bodies, attachments, or other sensitive content to an AI provider unless the user explicitly authorizes that data flow.

## AI-assisted implementation
- Read the relevant skill under `.agents/skills/` before substantial UX, accessibility, AI, or verification work.
- For any non-trivial feature, state the user problem, success criteria, states, risks, and verification plan before implementation.
- Prefer small, reviewable changes on the current feature branch. Do not merge, deploy to production, or alter production data unless explicitly requested.

## Core value: ambient computing
- Dashboard-first, background-first. The home screen is an overview, not a manual approval queue.
- The vast majority happens automatically: sync, classification and updates in the background with confidence thresholds (see `.agents/skills/ambient-computing/SKILL.md`).
- Manual review is only for low-confidence, conflicting, irreversible or consequential exceptions. No interruption by default.

## Core rule: Supabase-first data processing
- Most data processing happens in Supabase, not the frontend: aggregation, classification, filtering, search, sorting and pagination in Postgres RPC/views, Edge Functions or pg_cron (see `.agents/skills/supabase-first/SKILL.md` and `docs/DATA-PROCESSING.md`).
- Frontend is thin render + interaction only: UI state, RPC parameters for user intent, presentation formatting of single values. No client-side business logic, joins, grouping or derived totals over fetched data.
- Missing computation? Extend the RPC contract server-side instead of computing in React.
