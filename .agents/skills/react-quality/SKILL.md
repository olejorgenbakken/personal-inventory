---
name: react-quality
description: Build maintainable, performant React 19 and TypeScript interfaces with reliable state, component boundaries, and resilient async behavior.
---

# React quality skill

Use when implementing or refactoring React components, hooks, forms, or data-driven UI.

## Implementation
- Keep state minimal and derive values instead of duplicating state.
- Model asynchronous operations explicitly; distinguish initial loading, refresh, mutation pending, success, and failure.
- Prevent stale requests and race conditions when filters or search terms change.
- Debounce remote search when appropriate; preserve immediate local input feedback.
- Disable or guard duplicate mutations and show progress on the initiating control.
- Keep domain logic outside large JSX trees. Extract components when they have a clear responsibility.
- Use stable keys, typed API boundaries, exhaustive unions, and narrow error handling.
- Avoid effects for derived state and avoid unnecessary memoization.
- Handle empty, null, and malformed API values defensively.
- Preserve the existing stack; justify any new dependency with concrete value.

## Performance
- Measure before optimizing. Avoid needless rerenders, large synchronous work, and layout shifts.
- Lazy-load genuinely optional heavy features.
- Keep lists scalable; introduce virtualization only when measured volume warrants it.
- Prefer CSS for simple transitions and respect prefers-reduced-motion.

## Completion
Run typecheck and production build. Add tests for important state transitions and regressions. Review browser console and network behavior when browser tooling is available.
