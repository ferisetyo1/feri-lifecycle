---
name: to-spec
description: >-
  Stage 2 of the lifecycle: turn the current conversation and discovery brief
  into a spec — problem statement, solution, user stories, implementation
  decisions, testing decisions, and out-of-scope — and publish it to the
  project tracker. Use after /brainstorming, or when the user says "write the
  spec". Do not interview; synthesize what is already known.
disable-model-invocation: true
metadata:
  opencode/autoinvoke: false
---

# To Spec (Lifecycle Stage 2)

Turn the current conversation context and codebase understanding into a spec.
Do **not** interview the user; synthesize what you already know. Open questions
go in the spec as open questions, not as a new interview.

Read `docs/agents/issue-tracker.md` for where the spec is published. If it is
missing, use the default `.scratch/<feature-slug>/spec.md` and say so.

## Process

1. **Ground in the repo.** Explore enough to understand the current state if you
   have not already. Use the project's domain glossary vocabulary throughout the
   spec, and respect ADRs in the area you are touching.

2. **Sketch the seams.** Name the seams at which the feature will be tested.
   Prefer existing seams to new ones, and the highest seam possible. The ideal
   number of new seams is zero. Confirm the seams with the user before writing.

3. **Write the spec** using the template below, then publish it to the tracker.
   Apply the `ready-for-agent` triage label unless told otherwise.

## Spec template

```markdown
# Spec: <feature-slug>

**Status:** ready-for-agent
**Source:** .scratch/<feature-slug>/discovery.md

## Problem Statement
The problem the user faces, from the user's perspective.

## Solution
The solution, from the user's perspective.

## User Stories
A long, numbered list. Each: "As an <actor>, I want a <feature>, so that <benefit>."
Cover every aspect of the feature; more is better.

## Implementation Decisions
The modules to build or modify, interfaces, technical clarifications,
architectural decisions, schema changes, API contracts, and specific
interactions. Do not include file paths or code snippets — they go stale.
Exception: a prototype snippet that encodes a decision (state machine, reducer,
schema, type shape) may be inlined and labelled as coming from a prototype.

## Testing Decisions
What makes a good test here (external behavior, not implementation details);
which modules are tested; prior art for similar tests in the codebase; the
agreed seams.

## Out of Scope
What this spec deliberately does not cover.

## Open Questions
What is still unsettled and must be decided at design/architecture time.
```

## Boundaries

- No design, no architecture doc, no tickets, no code — later stages own those.
- Never invent requirements: everything traces to the discovery brief, the
  conversation, or the repo. Unsettled items go under Open Questions.
- Do not restate an existing ADR as a new decision; reference it.

## Hand off

Next stage: `/ux-design` (stage 3) if the feature has UI, otherwise
`/architecture` (stage 4). Status check: `/lifecycle`.
