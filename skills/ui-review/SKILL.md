---
name: ui-review
description: >-
  Read-only review of implemented UI against a feature's design doc and spec
  user stories: page inventory completeness, states, design-system consistency,
  and responsive behavior. Produces findings in the same schema as the
  quality-audit skill so they can become remediation tickets. Use when the user
  invokes /ui-review, or at stage 8 of the lifecycle alongside code review and
  quality audit.
---

# UI Review (Lifecycle Stage 8)

Verify the *implemented UI* against the *designed UI*. Read-only: you never
modify code; findings and recommendations are your only output. Findings use the
exact schema of the `quality-audit` skill (`references/finding-template.md` in
that skill's folder) so they flow into the same remediation pipeline.

## Context first

- The design doc: `.scratch/<feature-slug>/design.md` (page inventory, user
  flows, wireframes, design-file links, design-system notes, a11y requirements).
  If none exists, review against the spec's user stories alone and say so.
- The spec's user stories (reference by number; the spec owns them).
- `GLOSSARY.md` for labels and wording.
- The existing UI stack conventions (component library, tokens, layout patterns)
  — read prior-art pages, not just the new ones.

## Process

### 1. Pin the scope

A feature slug, a route, or a diff since a fixed point. Confirm scope before
reading; on re-run of a previous review, check only what changed since.

### 2. Verify the page inventory

Every designed route exists in code and every implemented route is designed. For
each: actor/permission gates match the design, and permission enforcement is
server-side (a hidden menu item is not enforcement — that is a finding for the
quality audit, but note it).

### 3. Verify states

For each page, check in code that designed states are implemented and reachable:
loading, empty, error, validation failure, permission denial. Each verified state
needs evidence (component + conditional render, or a test at the seam); each
missing state is a finding.

### 4. Design-system consistency

Components are reused, not re-implemented; tokens are used, not hard-coded values
duplicating them; layout follows the repo's dominant patterns. Judgement-call
findings here follow the repo's documented standards where they exist.

### 5. Responsive behavior

Breakpoint handling matches the design and existing patterns; overflow,
truncation, and navigation-at-small-sizes are addressed in code or flagged.

### 6. Report findings

Per finding, full schema: id (`UI-NN`), severity, category, description, files
with line references, evidence, reproduction, expected (from the design doc or
user story — cite it), actual, remediation, verification. Classify as Confirmed
defect / Potential risk / Missing verification / Accepted trade-off. Calibrated
severities:

- **Critical** — core flow unusable or data shown to the wrong actor.
- **High** — designed state missing on a primary path, permission gate UI-only.
- **Medium** — state missing on a secondary path, significant inconsistency with
  the design system.
- **Low** — cosmetic drift from wireframes, wording off-glossary.

## Limits — say them

You cannot render the page. Visual truth (does it actually look right?) needs a
browser tool or a human pass; record what was verified statically and mark the
rest `Missing verification` with the check that is absent.

## Hand off

- Findings fold into the running audit when `/quality-audit` is active; the audit
  orchestrator cross-checks Critical/High findings before accepting.
- Standalone: present findings and offer conversion to remediation tickets via the
  quality-audit pipeline (tracker conventions apply). Never fix.
