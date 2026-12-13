---
name: accessibility-review
description: >-
  Read-only accessibility review of implemented UI against WCAG 2.x core
  success criteria and the design doc's a11y requirements: semantic
  structure, forms, keyboard and focus, ARIA, contrast, and text
  alternatives. Produces findings in the same schema as the quality-audit
  skill. Use when the user invokes /accessibility-review, or at stage 8 of
  the lifecycle alongside UI review and quality audit.
---

# Accessibility Review (Lifecycle Stage 8)

Verify the implemented UI is operable by everyone. Read-only: findings are
your only output, in the `quality-audit` finding schema (ids prefixed
`A11Y-NN`). Evidence for every finding: the violated success criterion by
number plus `file:line`.

## Context first

- The design doc's a11y requirements section
  (`.scratch/<feature-slug>/design.md`) when it exists — the design
  *promised* these; an unimplemented promise is a finding.
- The UI stack: component library primitives (they usually carry a11y
  behavior), styling system (where contrast lives), form conventions.
- The routes in scope: a feature's pages, or the app's primary flows when
  no feature is named.

## Process

Checklist to run per page, in `references/wcag-checklist.md` — the
criterion-by-criterion list with what to look for in code. Summary of the
axes:

1. **Semantic structure** — landmarks, heading levels, lists as lists,
   buttons/links as elements (not clickable `div`s).
2. **Keyboard operability** — everything reachable and usable without a
   pointer; logical tab order; no traps (modals return focus, Esc works).
3. **Focus management** — visible focus styles not removed; focus moves
   sensibly on route change and dialog open/close.
4. **Forms** — every input labeled programmatically; errors identified in
   text and announced; required/invalid states not color-only.
5. **ARIA** — used where semantics are insufficient, correct roles/states,
   and never as a substitute for the right element.
6. **Text alternatives** — meaningful alt text; decorative images hidden
   from the tree; icon-only controls have accessible names.
7. **Color and contrast** — check color usage against the token values in
   code; flag ratios that fall below the criterion thresholds (4.5:1 body,
   3:1 large text and UI components) with the computed values.

## Severity calibration

- **Critical** — a primary flow cannot be completed non-visually or by
  keyboard (WCAG blockers on core actions).
- **High** — key information or feedback invisible to assistive tech
  (unlabeled errors, unnamed icon controls on primary actions).
- **Medium** — criterion violations on secondary paths; meaningful
  contrast failures below AA thresholds.
- **Low** — best-practice gaps (landmarks, heading order) without
  functional impact.

## Limits — say them

Static review cannot execute a screen reader or measure rendered pixels.
Findings from code analysis are `Confirmed defect` only when the criterion
is violated by construction (a missing label, a clickless `div`); computed
contrast needs a real rendering pass — mark those `Missing verification`
with the check that's absent (a CI a11y scan, an axe run, manual AT test).
Recommend the cheapest durable check (an automated a11y test at the seam)
for anything systemic.

## Hand off

Same as UI review: fold into an active `/quality-audit` run, or present
findings and offer remediation-ticket conversion. Never fix; never claim
AT testing happened unless it actually did.
