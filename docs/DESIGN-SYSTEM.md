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

## Composition principles

- **Content first:** use typography, spacing and alignment to establish hierarchy before adding containers or decoration.
- **Cards are optional:** do not place every section in a card. Reserve cards for independent content groups, selectable items or surfaces that need clear separation.
- **One clear focal point:** make the page purpose and primary action immediately apparent; keep secondary actions subordinate.
- **Less, but complete:** remove duplicate labels, decorative icons, redundant dividers and repeated status copy. Do not remove information or controls users need to understand and complete a task.
- **Progressive disclosure:** keep routine workflows simple and reveal advanced or infrequent options when requested.
- **Restrained styling:** use tokens consistently; avoid one-off colors, gradients, shadows, radii and animations. Accent color communicates interaction or meaningful state.
- **Functional components:** prefer existing primitives and variants. Add a new component or variant only when it captures a repeated pattern or meaningfully simplifies usage.
- **Accessible by default:** visual restraint must preserve visible focus, clear labels, status feedback, keyboard operation and minimum touch targets.

## Typography

- Do not use eyebrow labels, overlines or uppercase micro-labels. Use a clear page title and sentence-case labels only where needed.

## Enforced conventions

- Application source uses semantic Tailwind color utilities backed by CSS variables. Palette-specific utilities and arbitrary color values are rejected by `npm run check:ui`.
- Avoid JSX inline styles and decorative gradient utilities. Extend the shared token system when a genuine design need arises.
- Visible interactive targets must remain at least 44×44 CSS px; Playwright checks representative authenticated and unauthenticated flows.
- Responsive overflow and automated axe checks run in CI. These are regression guards, not a substitute for visual, keyboard and assistive-technology review.

Rules that carry over: focus always visible (`--ring`), touch targets at
least 44px (`min-h-11` / `size-11`), status never color-only, motion respects
`prefers-reduced-motion`, and axe (WCAG 2A/AA) runs in the Playwright suite.
Add components with the shadcn CLI pattern (`npx shadcn@latest add …`) or by
hand in the same style; keep variants in `cva` and merge classes with `cn()`
from `src/lib/utils.ts`.
