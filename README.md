# Personal Inventory

Private, dashboard-first ambient app: accounts, subscriptions, games,
streaming and competitions in one overview, with background sync and
classification in Supabase. Manual review exists only for exceptions.

- **Stack:** React 19, TypeScript, Vite, Tailwind v4, shadcn/ui on Base UI,
  Geist visual language; Supabase (Postgres/Auth/Edge Functions/pg_cron);
  Vercel.
- **Production:** https://inventory.lmfaole.party
- **Agents:** start with [AGENTS.md](AGENTS.md) — single source of truth.
  Machine index: [llms.txt](llms.txt). Tool setup:
  [docs/AI-AGENTS.md](docs/AI-AGENTS.md).

## Develop

```sh
cp .env.example .env.local   # Supabase URL + publishable key only
npm ci
npm run dev
npm run check                # lint + conventions + format + typecheck + build
npm run test:e2e             # Playwright + axe, Supabase mocked
```

Node 22 (see `.nvmrc`). Never put secret/service-role keys in frontend env
vars; the browser uses only the publishable key and allowlisted RPCs.
Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
