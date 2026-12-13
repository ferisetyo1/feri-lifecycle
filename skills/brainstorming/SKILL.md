---
name: brainstorming
description: >-
  Stage 1 of the software development lifecycle: dig into the underlying need,
  explore the problem space, and converge on a solution direction through a
  divergent-then-convergent interview. Produces a discovery brief that to-spec
  consumes. Use when the user invokes /brainstorming, or asks to brainstorm,
  explore ideas, dig into a need, or compare solution options before specifying
  anything.
---

# Brainstorming (Lifecycle Stage 1)

Dig into the need behind the request, then converge on one solution direction.
This is the divergent stage the rest of the lifecycle builds on: it produces a
**discovery brief**, not a spec. `/to-spec` owns the spec; `/architecture` owns
deep decision records. Run this when the idea itself is still formless, or when
several candidate solutions compete.

## Context first (read before asking anything)

- `GLOSSARY.md` and `docs/adr/`: use the project's vocabulary; check whether the
  idea collides with, or is settled by, an existing ADR.
- Agent docs (`docs/agents/*`): tracker conventions for where the brief goes.
- The configured tracker: does a `.scratch/<feature-slug>/` directory already
  exist for this idea (prior discovery, spec, tickets)? Reuse and update instead
  of starting fresh.
- Existing code: only to check whether the need is already met by something that
  exists — search by domain concept, not by the request's wording. An
  already-implemented need ends the brainstorm with a pointer.

## Process

### 1. Dig the need (divergent interview)

One question at a time. Chase the problem, not the proposed feature:

- Who exactly has this problem, and what are they doing today (workaround)?
- What triggers the need, and what happens if it stays unmet?
- What does success look like, measurably?
- What constraints are real (budget, process, regulation, existing behavior)?

Facts are your job (research the codebase, docs, prior artifacts); decisions are
the user's. Never state a business decision as if the user made it.

### 2. Generate and compare options

Draft 2–4 candidate directions, always including **"do nothing / use what
exists"** when plausible. For each: what it delivers, what it costs, main risk,
how it interacts with existing ADRs and modules. Then recommend one, with
reasoning, and let the user decide. Rejected options are recorded, not
discarded — the *reasons* are the durable value.

### 3. Write the discovery brief

Save as `.scratch/<feature-slug>/discovery.md` (create the directory; continue
the tracker's conventions from `docs/agents/issue-tracker.md`):

```markdown
# Discovery: <feature-slug>

**Status:** brainstormed <date>

## Problem
<the need, from the user's perspective>

## Users
<actors and their current workaround>

## Solution direction
<chosen option, in one paragraph>

## Alternatives considered
| Option | Why rejected |
| ------ | ------------ |

## Success measures
<how we'll know it worked>

## Open questions
<what must be settled at spec/design/architecture time>

## Domain notes
<new terms heard, flagged for GLOSSARY.md later>
```

The brief is an *input* to `/to-spec` — it is not the spec and must not grow
user stories, acceptance criteria, or implementation decisions.

### 4. Hand off

Recommend exactly one next step:

- Idea still needs sharpening → stay here one more round, or move to
  `/architecture` if the open questions are technical decisions rather than
  product ones.
- Direction is settled → `/to-spec`, pointing it at the discovery brief.
- Unsure where things stand overall → `/lifecycle`.

## Boundaries

- No spec, no tickets, no designs, no code — later stages own those.
- No ADRs or GLOSSARY edits; flag terms and decisions for the skills that own them.
- Don't invent requirements: everything in the brief traces to something the
  user said or the repo showed. Open questions exist precisely for what is not
  settled yet.
