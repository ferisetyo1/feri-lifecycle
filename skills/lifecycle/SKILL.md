---
name: lifecycle
description: >-
  Router for the nine-stage software development lifecycle: detect the current
  stage from repo artifacts (discovery brief, spec, design doc, architecture
  doc, tickets, audit reports, changelog) and recommend the exact next skill
  and command. Use when the user invokes /lifecycle, or asks "what's next",
  "where are we", or how to move a feature through discovery → spec → design →
  architecture → planning → quality gate → implementation → verification →
  release.
---

# Lifecycle (Router)

One router over the nine-stage software development lifecycle. It recommends the
next step; it does not run it. **Before recommending a stage, read that stage's
SKILL.md** — the summaries here are orientation only.

## The stages

| # | Stage | Skill(s) | Command | Proven by (artifact) |
| - | ----- | -------- | ------- | -------------------- |
| 0 | Project Skeleton | `new-project` (+ `setup-lifecycle`) | `/new-project` | a project that builds (starter pack or existing repo) |
| 1 | Product Discovery | `brainstorming` | `/brainstorming` | `.scratch/<feature>/discovery.md` |
| 2 | Product Specification | `to-spec` | `/to-spec` | `.scratch/<feature>/spec.md` |
| 3 | UI/UX Design | `ux-design` (+ `figcraft-use`) | `/ux-design` | `.scratch/<feature>/design.md` + design file |
| 4 | System Architecture | `architecture` | `/architecture` | `.scratch/<feature>/architecture.md` + ADRs |
| 5 | Technical Planning | `to-tickets` | `/to-tickets` | `.scratch/<feature>/issues/NN-*.md` |
| 6 | Quality Gate (pre-implementation) | `quality-audit` | `/quality-audit spec` | `docs/quality-audit/` + findings |
| 7 | Implementation | `implement` + `tdd` | `/implement` (per ticket or whole spec) | tickets `Status: done` + integration branch |
| 8 | Verification & Review | `code-review` + `quality-audit` + `ui-review` + `accessibility-review` | `/code-review`, `/quality-audit`, `/ui-review`, `/accessibility-review` | review reports + `docs/quality-audit/` findings |
| 9 | Release | `release-docs` (+ `pr`) | `/release-docs` | `CHANGELOG.md` + release notes |

All stage skills are feri-authored and self-contained. `figcraft-use` needs the
FigCraft MCP (optional); every other skill works without external tooling.

The remediation loop is part of the lifecycle: stage 8 findings → tickets
(stage 5 artifacts) → `/implement` (stage 7) → re-verify. A stage-8 run is not
finished until every Critical/High finding is either fixed and re-verified, or
triaged (`ready-for-human`/`wontfix`) by a human.

First install on a new repo: run `/setup-lifecycle` once to create
`docs/agents/*` and the `AGENTS.md` contract. Stage 0 is optional and only for a
repo with no code yet: `/new-project` scaffolds from a starter pack (it asks which
one), then `/setup-lifecycle` wires the conventions into that fresh skeleton.

## Stage detection

Derive the current stage from artifacts, in this order (first hit wins):

0. **No code yet** — no `package.json`, no `src/`, and no feature directory →
   stage 0: recommend `/new-project`, which asks which starter pack to use.
1. **Feature directory**: locate the tracker (per `docs/agents/issue-tracker.md`;
   default `.scratch/<feature-slug>/`). If the user named a feature, use it;
   else pick the most recently modified one and say which you picked.
2. Read its artifacts' existence **and freshness** (`git log` dates), not just
   presence — a stale spec with fresh code is a finding, not a green light.
3. Tickets: any open ticket with all blockers done → stage 7 is *in progress*;
   recommend `/implement` on the frontier ticket.
4. Audit artifacts: `docs/quality-audit/README.md` verdict + checkpoint; open
   Critical/High findings → stage 8 loop, not a new stage.
5. No feature directory at all → stage 1.

## Responding

Structure the answer as:

1. **Where you are** — stage number + name + the artifact evidence (paths, dates).
2. **In-flight items** — open tickets on the frontier, unresolved audit findings,
   missing verification from prior reviews.
3. **Recommended next action** — one command, with the exact invocation, and why
   it is next.
4. **Stage skips** — stages can be compressed for small work (e.g. tiny fix:
   spec → tickets → implement), but **stages 6 and 8 never disappear**. If the
   user wants to skip a quality gate, name the risk and record their decision.

## Hard rules

- Recommend, don't execute: end the turn with the recommended command.
- Never claim a stage ran because its artifact exists — artifacts can be stale;
  check freshness and say so.
- Respect the installed set: if a stage's skill isn't installed, say so and offer
  the closest available alternative.
- For bug-fix-only work, the main flow is overkill — point at a focused
  diagnosis plus `/implement`; `/diagnosing-bugs` is a valid shortcut only if
  that skill is installed.
