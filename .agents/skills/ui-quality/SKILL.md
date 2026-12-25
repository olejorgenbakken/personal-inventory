---
name: ui-quality
description: UX, design system, accessibility and React implementation quality. Use for any screen, flow, component or visual change.
---

# UI quality

Consolidates the former ux-design, design-systems, accessibility and
react-quality skills. Visual foundations: `docs/DESIGN-SYSTEM.md`.

## UX

- Identify user, task, frequency, risk, success. Label assumptions; do not
  invent research. Shortest clear flow; remove decisions the system can make
  (see ambient-computing skill).
- Design every state before coding: loading, empty, filtered-empty, error/
  retry, success, disabled, permission denied, destructive confirmation.
- Primary action obvious, secondary quiet. Labels describe outcomes.
  Norwegian Bokmål microcopy, concise and concrete; errors say how to fix.
- Never imply success before the server confirms. Distinguish source data,
  system classification and AI suggestions; show evidence/uncertainty.

## Design system

- shadcn/ui components owned in `src/components/ui/` on Base UI primitives,
  Tailwind v4, Geist tokens in `src/styles.css`. Add tokens, never hard-code
  colors. One design language — no competing systems or variant explosion.
- Compact hierarchy, restrained typography, stable layouts, mobile-first
  from 320px, dark mode via `prefers-color-scheme`, reduced motion respected.

## Accessibility (WCAG 2.2 AA target)

- Semantic HTML; buttons for actions, links for navigation. Every input
  labelled; icon-only controls have accessible names.
- Full keyboard operation, logical focus order, always-visible focus.
  Dialogs trap and return focus (Base UI primitive — do not reimplement).
- Status/errors announced via live regions without chatter; never
  color-only state; sufficient contrast; 44px touch targets; reflow at
  320px and 200% zoom.
- Axe (WCAG 2A/AA) runs in Playwright — keep it green, and manually check
  keyboard path for new interactions.

## React implementation

- Minimal state; derive, don't duplicate. Model async explicitly
  (loading/refresh/pending/success/failure); guard duplicate mutations;
  debounce remote search; ignore stale responses.
- Thin frontend: RPC parameters for intent, render server-shaped data
  (supabase-first skill). Typed API boundaries, exhaustive unions, stable
  keys, defensive handling of null/malformed API values.
- Base UI, not Radix: compose with the `render` prop, not `asChild`. Read the
  existing primitive in `src/components/ui/` before using or adding one.
- Do not grow `src/App.tsx` with new screens; put a new screen in its own
  module and keep Supabase calls in `src/lib/`.
- No effects for derived state, no speculative memoization, no new
  dependency without concrete value. Extract components by responsibility,
  not by line count.
