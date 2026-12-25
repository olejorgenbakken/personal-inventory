---
name: verification
description: Verify user-facing features across UI, API, data, accessibility, and deployment boundaries with explicit evidence.
---

# Verification skill

Use after any non-trivial feature or when diagnosing behavior.

## Plan

Translate the user story into observable acceptance criteria. Identify the exact UI entry point, API/RPC, data boundary, and expected result.

## Verify

1. Typecheck and production build.
2. Automated unit/component/e2e checks that exist; report skipped checks honestly.
3. Browser flow at mobile and desktop sizes when browser access is available.
4. Keyboard-only path, focus behavior, labels, and error announcements.
5. Loading, empty, filtered-empty, error, retry, and mutation states.
6. Network requests and console errors. Confirm no private tables or secrets are accessed from the client.
7. Deployment environment and commit identity when deployed.

## Evidence

For each acceptance criterion record pass, fail, or not tested, with the command, screenshot, request, or observed behavior that supports it. Stop at the first broken boundary and fix it before testing downstream behavior.

Never claim end-to-end success based only on a successful build. Never claim accessibility compliance from an automated scan alone.
