---
name: to-tickets
description: >-
  Stage 5 of the lifecycle: break a spec or the current conversation into a set
  of tracer-bullet tickets, each declaring its blocking edges, published to the
  configured tracker. Use after /architecture, or when the user asks to break
  the plan into tickets.
disable-model-invocation: true
metadata:
  opencode/autoinvoke: false
---

# To Tickets (Lifecycle Stage 5)

Break a plan, spec, or conversation into **tickets**: tracer-bullet vertical
slices, each declaring the tickets that **block** it.

Read `docs/agents/issue-tracker.md` for the tracker. If it is missing, use the
default local-markdown layout under `.scratch/<feature-slug>/issues/` and say so.

## Process

### 1. Gather context

Work from what is already in the conversation. If the user passes a reference
(a spec path, an issue number or URL), fetch it and read its full body and
comments.

### 2. Explore the codebase (optional)

If you have not already explored, do so. Ticket titles and descriptions use the
project's domain glossary vocabulary and respect ADRs in the area. Look for
opportunities to **prefactor** the code to make implementation easier — "make
the change easy, then make the easy change."

### 3. Draft vertical slices

Break the work into **tracer bullet** tickets.

- Each slice cuts a narrow but COMPLETE path through every layer (schema, API,
  UI, tests): vertical, NOT a horizontal slice of one layer.
- A completed slice is demoable or verifiable on its own.
- Each slice fits in a single fresh context window.
- Any prefactoring comes first.

Give each ticket its **blocking edges**: the other tickets that must complete
before it can start. A ticket with no blockers can start immediately.

**Wide refactors are the exception to vertical slicing.** A wide refactor is one
mechanical change (rename a column, retype a shared symbol) whose blast radius
fans across the whole codebase, so no single slice can land green. Sequence it as
**expand–contract**: expand (add the new form beside the old), migrate call sites
in batches sized by blast radius (each batch its own ticket blocked by the
expand), then contract (delete the old form, blocked by every migrate batch).
When even the batches cannot stay green alone, let them share an integration
branch that all block a final integrate-and-verify ticket.

### 4. Quiz the user

Present the proposed breakdown as a numbered list. For each ticket show:

- **Title**: short descriptive name
- **Blocked by**: which other tickets (if any) must complete first
- **What it delivers**: the end-to-end behaviour this ticket makes work

Ask: is the granularity right (too coarse / too fine)? are the blocking edges
correct? should any tickets be merged or split? Iterate until the user approves.

### 5. Publish the tickets

- **Local files** → one file per ticket under
  `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01` in
  dependency order (blockers first). Each file's "Blocked by" lists the numbers
  it depends on. One ticket per file, never a single combined file.
- **A real tracker (GitHub, Linear, …)** → one issue per ticket in dependency
  order, using native blocking links where available. Apply the
  `ready-for-agent` triage label unless instructed otherwise.

Work the **frontier**: any ticket whose blockers are all done. Do NOT close or
modify any parent issue.

### 6. Ticket template (local markdown)

```markdown
# <NN>: <Ticket title>

**What to build:** the end-to-end behaviour this ticket makes work, from the
user's perspective, not a layer-by-layer implementation list.

**Blocked by:** the numbers/titles that gate this one, or "None (can start immediately)".

**Status:** ready-for-agent

- [ ] Acceptance criterion 1
- [ ] Acceptance criterion 2
```

Avoid specific file paths or code snippets — they go stale fast. Exception: a
prototype snippet that encodes a decision (state machine, reducer, schema, type
shape) may be inlined and labelled.

## Boundaries

- No code, no design, no architecture — later stages own those.
- One ticket per file on the local tracker; a combined file is a defect.
- Never renumber or reuse an existing ticket number.

## Hand off

Next stage: `/quality-audit spec` (stage 6) as the pre-implementation gate, then
`/implement` (stage 7) on the frontier ticket. Status check: `/lifecycle`.
