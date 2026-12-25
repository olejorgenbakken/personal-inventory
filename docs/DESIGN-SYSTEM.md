# Design system

shadcn/ui-style components (source owned in `src/components/ui/`, config in
`components.json`) built on Base UI primitives (`@base-ui/react`) with
Tailwind CSS v4. Visual language follows Vercel Geist: Geist Sans/Mono
(self-hosted via Fontsource variable fonts), black/white surfaces, `#0070F3`
accent, 6px radius (`--radius`). Dark mode follows `prefers-color-scheme`.

Tokens are shadcn CSS variables in `src/styles.css` (`--background`,
`--primary`, `--accent`, `--ring`, …), mapped to Tailwind utilities via
`@theme inline`. Add new values as tokens; never hard-code colors in
components. Interactive primitives with real behavior (dialog, tabs, button,
input, separator) come from Base UI so focus trapping, keyboard navigation
and ARIA wiring are handled by the primitive, not reimplemented.

Rules that carry over: focus always visible (`--ring`), touch targets at
least 44px (`min-h-11` / `size-11`), status never color-only, motion respects
`prefers-reduced-motion`, and axe (WCAG 2A/AA) runs in the Playwright suite.
Add components with the shadcn CLI pattern (`npx shadcn@latest add …`) or by
hand in the same style; keep variants in `cva` and merge classes with `cn()`
from `src/lib/utils.ts`.
