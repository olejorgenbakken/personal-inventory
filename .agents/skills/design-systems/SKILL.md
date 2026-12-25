---
name: design-systems
description: Create and evolve coherent design systems with semantic tokens, accessible components, responsive rules, and interaction patterns.
---

# Design systems skill

Use when establishing visual foundations, creating reusable components, or making changes across multiple screens.

## Foundations
- Audit existing UI before proposing a new visual language. Reuse good patterns; do not introduce a competing design system.
- Define semantic tokens for surfaces, text, borders, interactive states, status, spacing, typography, radii, shadows, and motion.
- Prefer role-based tokens (for example, surface-raised or text-muted) over raw color names in components.
- Keep typography hierarchy compact and consistent. Prioritize readability and predictable scanning.
- Define hover, focus-visible, active, disabled, loading, selected, invalid, and destructive states.
- Ensure light/dark modes only when there is a real product requirement; do not add theme complexity speculatively.

## Components
- Build from accessible primitives. Document intent, variants, states, and when not to use a component.
- Avoid variant explosion and overly generic components with dozens of props.
- Keep layout composition flexible; avoid hard-coded dimensions that break at mobile widths.
- Use consistent spacing and touch target rules.
- Use icons consistently and pair unfamiliar icons with text labels.

## Governance
- Treat token changes as system-level changes: check all affected screens.
- Keep design decisions and deviations documented.
- Validate contrast and focus states when tokens change.
- Use Figma when it adds value: inspect existing libraries and variables before creating parallel components.
