---
name: ux-design
description: Design and improve product experiences end-to-end, from user problem and information architecture to interaction states and visual polish.
---

# UX design skill

Use for new screens, flows, redesigns, or any change that materially affects user experience.

## Workflow
1. Identify the user, task, context, frequency, risk, and definition of success. Do not invent user research; label assumptions.
2. Map the shortest clear task flow. Remove unnecessary decisions, steps, and cognitive load.
3. Define information hierarchy: page purpose, primary action, supporting context, secondary actions.
4. Specify every relevant state before coding: loading, success, empty, filtered-empty, error/retry, disabled, permission denied, stale data, and confirmation.
5. Design mobile-first, then scale up. Preserve readable line lengths, touch targets, and stable layouts.
6. Use the existing visual language. Establish semantic tokens for color, typography, spacing, radii, borders, elevation, and motion; avoid one-off styling.
7. Write realistic Norwegian microcopy. Explain what happened, what the user can do, and whether data was saved.
8. Review the implementation against the intended flow at narrow and wide viewports.

## Quality bar
- One clear primary action per context.
- No dead ends: errors have recovery paths and empty states explain what to do next.
- Destructive or consequential actions are explicit and reversible where possible.
- Feedback is immediate and specific; prevent duplicate submissions.
- Never rely on color alone to communicate status.
- Avoid fake metrics, decorative charts, unexplained AI scores, and generic placeholder copy.
- Prefer progressive disclosure for advanced details.
- Keep accessibility and performance as design requirements, not cleanup tasks.

## Deliverable
For substantial work, produce a short UX brief: user goal, flow, key states, responsive behavior, accessibility considerations, and acceptance criteria. Then implement and verify it.
