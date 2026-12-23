---
name: ux-design
description: >-
  Stage 3 of the software development lifecycle: user flows, page inventory,
  wireframes, design-system alignment, and accessibility requirements for a
  feature. Consumes the spec's user stories and the existing UI stack; writes a
  per-feature design doc that implementation and ui-review consume. Use when
  the user invokes /ux-design, or asks for UI/UX design, user flows, wireframes,
  page layouts, or mockups.
---

# UX Design (Lifecycle Stage 3)

Design *how the feature presents*: user flows, screens, and states. The spec
(owned by `/to-spec`) owns *what* and *why* — this skill never restates user
stories as its own or adds new ones; it references them.

## Context first

- The spec: `.scratch/<feature-slug>/spec.md` (or the tracker location from
  `docs/agents/issue-tracker.md`). Every design element must trace to a user
  story; if a needed screen has no story behind it, raise the gap instead of
  designing silently.
- `GLOSSARY.md`: labels and wording use domain vocabulary.
- Existing UI stack: discover the framework, styling system, component library,
  design tokens, layout conventions, and form/feedback patterns the codebase
  already uses. Read one or two representative existing pages as prior art
  before proposing anything new.
- Existing design doc for the feature (`.scratch/<feature-slug>/design.md`), if a
  previous run wrote one — update in place.
- Design file conventions: look for the project's canonical design URL/file in
  `docs/agents/domain.md`, `AGENTS.md`, and `docs/design/`. If the repo has no
  canonical design file URL, do not silently treat prose as final design — record
  an explicit interim design note plus the owner follow-up.
- ADRs touching UI decisions (routing, state management, theming).

## Process

### 1. User flows

For each user story group, one flow: entry point, steps, decision points, exit
states. Render as mermaid `flowchart`. Cover the unhappy paths the spec's stories
imply: validation failure, permission denial, loading, empty, and error states.
Name each state so implementation can test it.

### 2. Page inventory

A table of every route the feature touches:

| Route | Purpose | Actor(s) | Key stories | States |
| ----- | ------- | -------- | ----------- | ------ |

Flag permission-gated routes explicitly — this feeds both `/architecture`
(security boundaries) and the audit later.

### 3. Wireframes

Text/ASCII wireframes per page: regions, key components, primary actions, data
displayed. Reuse existing components wherever the UI stack has one; name them. A
visual question that cannot settle on paper (does this state model feel right?
does the layout work?) → build a throwaway static prototype or ask the user to
decide, rather than designing in the abstract.

### 4. Design authoring (optional but recommended)

When the project has a design tool wired up, author the screens there and export
a design file, so implementation reads from a real frame instead of prose. The
bundled `figcraft-use` skill drives FigCraft and exports a `.fig`; projects using
Figma directly skip that skill and use their normal flow. Record the design file
path and frame links in the design doc.

If the repo has no canonical Figma/design file URL, `design.md` is an **interim
design record** until one exists. State that explicitly at the top of
`design.md`, record the owner follow-up, and let `/lifecycle` flag it as open —
never present an interim `design.md` as the final design of record.

### 5. Design-system alignment

Map the design onto existing tokens/components. If the repo has no design
system, propose the *minimum* set of conventions this feature needs, reusing the
dominant existing patterns — never introduce a new styling library or component
framework in a design doc.

### 6. Accessibility requirements

Per page, list the concrete a11y requirements the design implies (semantic
structure, keyboard path, labels, contrast-sensitive choices). Keep it as a
requirements list here; `/accessibility-review` verifies the implementation
against it at stage 8.

### 7. Write the design doc

Save as `.scratch/<feature-slug>/design.md` (update in place on re-run): flows,
page inventory, wireframes, design-file path (or explicit interim record +
owner follow-up when no canonical design file exists), design-system notes,
a11y requirements, a **UI verification checklist** for stage 8 (desktop + mobile
390 px viewport, no horizontal overflow, modals fit and scroll in viewport,
keyboard/Esc/close/focus behavior, labels/roles/contrast and no color-only
cues), and **Open questions** for anything the user must decide. Never invent
requirements — open questions exist for what the spec does not settle.

### 8. Hand off

Next stage: `/architecture` (stage 4). If the spec itself turns out to have
UI-shaped gaps, surface them for `/to-spec` instead of patching over them here.
Status check any time: `/lifecycle`.

## Boundaries

- No code, no tickets, no architecture — implementation and later stages own those.
- No competing spec: reference user stories by number instead of rewriting them.
- Design decisions the user must make (naming, layout preference, branding) are
  asked, not assumed.
- No canonical design URL means an explicit interim design record + owner
  follow-up, never a silent claim that `design.md` is the final design file.
