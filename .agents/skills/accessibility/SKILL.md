---
name: accessibility
description: Audit and implement accessible React interfaces using semantic HTML, keyboard interaction, focus management, and WCAG-oriented checks.
---

# Accessibility skill

Use whenever UI controls, navigation, dialogs, forms, dynamic updates, or visual presentation change.

## Required checks
- Prefer native semantic elements; use buttons for actions and links for navigation.
- Every input has a programmatic label. Every icon-only control has an accessible name.
- All functionality works with keyboard alone; focus order is logical and focus is always visible.
- Dialogs manage focus, expose an accessible name, close predictably, and return focus to the trigger.
- Dynamic status and error messages are announced appropriately without excessive live-region chatter.
- Contrast is sufficient; never communicate state through color alone.
- Respect browser zoom, text resizing, reduced motion, and reflow at 320 CSS pixels.
- Touch targets should be comfortably usable; aim for 44×44 CSS px where practical.
- Tables, lists, and headings use meaningful structure. Do not skip heading levels for styling.
- Validation errors identify the field and explain how to fix it.

## Review
Check keyboard flow, visible focus, screen-reader names, error handling, reduced motion, contrast, and mobile reflow. Use automated checks as a supplement, not a substitute for manual interaction testing.

## Acceptance
No keyboard traps, unlabeled controls, inaccessible custom widgets, or color-only status indicators. Document any known WCAG gaps instead of claiming blanket compliance.
