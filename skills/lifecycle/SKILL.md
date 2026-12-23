---
name: lifecycle
description: >-
  Router for the nine-stage software development lifecycle: detect the current
  stage from repo artifacts (discovery brief, spec, design doc, architecture
  doc, tickets, audit reports, changelog), flag release/tracker/quality-gate
  drift, and recommend the exact next skill and command. Use when the user
  invokes /lifecycle, or asks "what's next", "where are we", or how to move a
  feature through discovery → spec → design → architecture → planning → quality
  gate → implementation → verification → release.
---

# Lifecycle (Router)

One router over the nine-stage software development lifecycle. It recommends the
next step; it does not run it. **Before recommending a stage, read that stage's
SKILL.md** — the summaries here are orientation only.

## The stages

| # | Stage | Skill(s) | Command | Proven by (artifact) |
| - | ----- | -------- | ------- | -------------------- |
| 1 | Product Discovery | `brainstorming` | `/brainstorming` | `.scratch/<feature>/discovery.md` |
| 2 | Product Specification | `to-spec` | `/to-spec` | `.scratch/<feature>/spec.md` |
| 3 | UI/UX Design | `ux-design` (+ `figcraft-use`) | `/ux-design` | `.scratch/<feature>/design.md` + design file **or explicit interim record** |
| 4 | System Architecture | `architecture` | `/architecture` | `.scratch/<feature>/architecture.md` + ADRs |
| 5 | Technical Planning | `to-tickets` | `/to-tickets` | `.scratch/<feature>/issues/NN-*.md` (+ canonical `issues-map.json` when published) |
| 6 | Quality Gate (pre-implementation) | `quality-audit` | `/quality-audit spec` | `docs/quality-audit/` + findings (or recorded compressed gate) |
| 7 | Implementation | `implement` + `tdd` | `/implement` (per ticket or whole spec) | tickets `Status: done` + integration branch |
| 8 | Verification & Review | `code-review` + `quality-audit` + `ui-review` + `accessibility-review` | `/code-review`, `/quality-audit`, `/ui-review`, `/accessibility-review` | review/gate records + `docs/quality-audit/` findings |
| 9 | Release | `release-docs` (+ `pr`) | `/release-docs` | `CHANGELOG.md` + `docs/releases/<v>.md` + tag/GitHub Release + synced version/manual |

All stage skills are feri-authored and self-contained. `figcraft-use` needs the
FigCraft MCP (optional); every other skill works without external tooling.

The remediation loop is part of the lifecycle: stage 8 findings → tickets
(stage 5 artifacts) → `/implement` (stage 7) → re-verify. A stage-8 run is not
finished until every Critical/High finding is either fixed and re-verified, or
triaged (`ready-for-human`/`wontfix`) by a human.

First install on a new repo: run `/setup-lifecycle` once to create
`docs/agents/*` and the `AGENTS.md` contract.

## Health checks (run before stage detection)

These are repo-health facts, not stages. Report every finding with paths/dates
in "Health gaps" before naming a stage; a blocking gap means the recommended
action is remediation, not a stale stage.

### 1. Release ↔ feature artifacts and version sync

Collect releases from `CHANGELOG.md` headings, `docs/releases/v*.md`, git tags,
and the current version in `package.json` (plus version constants/manual/lockfile
where present).

- A release is **covered** when a `.scratch/<feature>/` directory links to it —
  a version string in its artifacts, tracked commits in the release range, or
  an ADR added in that range named for the feature — and holds the required
  stage artifacts (discovery/spec/design/architecture/issues, or the
  small-change `change.md` + design note + verification record).
- A release with user-visible features (`### Added`/`Changed`, `feat:` commits)
  but no linked feature directory is a **release-without-feature-artifacts**
  gap. Name the version, what shipped, and the missing directory/artifacts.
- Check **version sync** for the current release: `package.json` (and lockfile
  root), `APP_VERSION`/`MANUAL_VERSION`, manual PDF(s), `CHANGELOG.md` heading,
  `docs/releases/v<version>.md`, git tag, and GitHub Release with notes. Any
  disagreement is a gap; run or recommend the repo release check
  (`scripts/release-check.mjs` or the setup template).

### 2. Tracker integrity and freshness

Read `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md`, and
`git remote -v`. Compare the written conventions with reality:

- **Stale docs/agents**: says "no remote yet" while a git remote exists; claims
  all feature directories are published while a `.scratch/<feature>/` directory
  is untracked in git (`git ls-files .scratch/<feature>` empty) or while GitHub
  issues/releases exist with no sync note. Recommend updating
  `docs/agents/issue-tracker.md` in place.
- **Untracked published scratch**: flag every `.scratch/<feature>/` with
  untracked files (published artifacts and `issues-map.json` must be committed;
  `.scratch/` is never gitignored).
- **Ticket metadata** must be consistent before trusting a frontier: plain
  `Status:`, `Area:`, `Blocked by:` lines near the top (no `**Status:**`, no
  `Depends on:`), allowed status/area values, and blocker references that
  resolve to a ticket filename/stem or canonical map slug (reject bare numbers
  like `01`, titles, parenthetical prose).
- **`issues-map.json`** must use canonical slug keys (ticket filename minus
  leading `NN-` and `.md`; never `01-slug` or title variants), map every ticket
  to a unique positive integer, and have no stale/missing entries.

If any tracker artifact is invalid, report the findings and recommend fixing
`docs/agents/*` and `.scratch` artifacts **first**; do not present a frontier
computed from invalid data. The `setup-lifecycle` `tracker-check.mjs` template
or its checklist covers these items.

### 3. Quality-gate evidence for the current release

Stages 6 and 8 must leave evidence. Look for `docs/quality-audit/v<version>.md`
(or a current-release gate record) plus UI/a11y review records where UI shipped.
If missing, stale relative to the release commits, or claiming checks without
commands/exit status, report a **missing gate evidence** gap. A release note's
"verified" claim is not gate evidence; a compressed gate must still record what
ran, the risk, and the owner's decision.

### 4. Design record status

Find the repo's canonical design URL (in `docs/agents/domain.md`, `AGENTS.md`,
or `docs/design/`). If none exists and a feature has `design.md`:

- it is acceptable only when it explicitly states it is an **interim design
  record** with the owner follow-up;
- flag the interim record in output as an open follow-up (never silently accept
  prose `design.md` as final design); small UI changes must still record a
  design note or explicit interim record.

## Stage detection

Derive the current stage from artifacts after the health checks, in this order
(first hit wins):

1. **Feature directory**: locate the tracker (per `docs/agents/issue-tracker.md`;
   default `.scratch/<feature-slug>/`). If the user named a feature, use it;
   else pick the most recently modified one and say which you picked. Also
   recognize a lightweight small-change directory containing `change.md`.
2. Read its artifacts' existence **and freshness** (`git log` dates), not just
   presence — a stale spec with fresh code is a finding, not a green light.
3. Tickets: once tracker metadata validates, any open ticket with all blockers
   done → stage 7 is *in progress*; recommend `/implement` on the frontier
   ticket. Invalid tracker metadata → stop at tracker remediation first.
4. Audit/gate artifacts: current-release gate report verdict + checkpoint; open
   Critical/High findings → stage 8 loop, not a new stage. Missing gate record →
   remediation (stage 6/8 evidence) before release or completion.
5. Release gaps from health check 1 → recommend backfilling feature/change
   artifacts, tracker sync, and gate evidence before `/release-docs` or starting
   the next feature. Do not recommend an older stage as if the release work
   never happened.
6. No feature directory and no release gaps → stage 1. A small `change.md`
   directory in progress with verified gate record → stage 7/complete; missing
   design/verification record → complete the small-change path.

## Small-change path (bug fixes and UI tweaks)

Bug-fix-only work and small UI changes skip stages 1–4 without forcing the full
nine stages, but never skip design or verification silently:

- `.scratch/<change-slug>/change.md` — date, type (`bug fix` or `ui tweak`),
  diagnosis and scope, links to changed files/commits, verification checklist.
- `.scratch/<change-slug>/design.md` for any UI-impacting change (design note
  or explicit interim record when no canonical Figma URL exists), or an explicit
  `Design: no UI impact` line in `change.md` for non-UI fixes.
- A recorded gate/verification decision: what ran, what was compressed, the
  risk, and the owner's decision — in `change.md` or
  `docs/quality-audit/<release>.md`. Missing this record means the small-change
  path is incomplete, not done.
- Implement via `/implement`; verify before marking done.

UI verification checklist (small changes and stage 8 UI review): desktop
viewport **and** mobile 390 px, no horizontal overflow, modals/dialogs fit and
scroll inside the viewport, keyboard/Esc/close/focus behavior, and accessibility
basics (labels, roles, focus visibility, contrast, never color-only status).

## Responding

Structure the answer as:

1. **Where you are** — stage number + name + artifact evidence (paths, dates),
   or "repo health gaps block stage detection" when applicable.
2. **Health gaps & in-flight items** — release-without-feature-artifacts,
   version sync mismatches, stale docs/agents, untracked `.scratch`, invalid
   ticket/map metadata, missing gate evidence, interim design follow-up, open
   frontier tickets, unresolved audit findings.
3. **Recommended next action** — one command with exact invocation and why it
   is next; when blocking gaps exist, recommend fixing those artifacts first.
4. **Stage skips & gate decisions** — stages can be compressed for small work
   via the small-change path, but **stages 6 and 8 never disappear**. If the
   user wants to skip or compress a quality gate, name the risk and require the
   decision to be recorded (never silent).

## Hard rules

- Recommend, don't execute: end the turn with the recommended command.
- Never claim a stage ran because its artifact exists — artifacts can be stale;
  check freshness and say so.
- Never claim a release is complete without version/manual/changelog/release
  notes/tag/GitHub Release sync and a gate record for the current release.
- Never trust a frontier from invalid ticket metadata or an invalid
  `issues-map.json`; report tracker findings first.
- Respect the installed set: if a stage's skill isn't installed, say so and offer
  the closest available alternative.
- For bug-fix-only work, the main flow is overkill — point at the small-change
  path (diagnosis/change note + design note + verification checklist) and
  `/implement`; `/diagnosing-bugs` is a valid shortcut only if installed.
