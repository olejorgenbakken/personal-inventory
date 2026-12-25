## What / why

<!-- User problem and change, 2-3 lines. Link issue if any. -->

## Verification

- [ ] `npm run check` passes (lint, format, typecheck, build)
- [ ] `npm run test:e2e` passes (Playwright + axe), or skipped: why
- [ ] States handled: loading / empty / error / success / disabled
- [ ] No secrets exposed; Supabase RPC/allowlist boundaries preserved
- [ ] Ambient + Supabase-first: nothing manual or client-computed that
      belongs in the background / in Supabase

## UI changes (delete if none)

- [ ] Before/after screenshots attached (audit captures in CI artifact `ui-audit`)
- [ ] Each removal explained in one sentence; functionality/routes/data unchanged
- [ ] Reference pattern named (Linear / Geist / Mobbin screen)

## Notes

<!-- Screenshots, risks, follow-ups, known limitations. -->
