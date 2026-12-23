<!-- lifecycle-contract:start -->
## Software development lifecycle (feri-lifecycle)

This repository follows a **nine-stage lifecycle**. Every product, design, and
engineering change moves through it in order. Do not skip stages and do not
write implementation code before the earlier stage artifacts exist.

0. `/new-project` → a project that builds (starter pack; asks which template) —
   only for a repo with no code yet
1. `/brainstorming` → `.scratch/<feature>/discovery.md`
2. `/to-spec` → `.scratch/<feature>/spec.md`
3. `/ux-design` → `.scratch/<feature>/design.md` (+ design file, or explicit interim record)
4. `/architecture` → `.scratch/<feature>/architecture.md` (+ ADR if irreversible)
5. `/to-tickets` → `.scratch/<feature>/issues/NN-*.md` + canonical `issues-map.json` when published
6. `/quality-audit spec` → `docs/quality-audit/` (or recorded compressed gate)
7. `/implement` / `/tdd` → tickets `Status: done` + integration branch
8. `/code-review`, `/quality-audit`, `/ui-review`, `/accessibility-review` → recorded gate/review evidence
9. `/release-docs` (+ `/pr`) → `CHANGELOG.md`, `docs/releases/<v>.md`, tag/GitHub Release, synced version + manual

Not sure where you are? Run `/lifecycle` (or load the `lifecycle` skill). It
reads the artifacts and names the exact next command. It recommends; it does not
execute a stage.

### Small changes (lightweight path)

Bug-fix-only work and small UI tweaks skip stages 1–4, but never silently skip
design or verification. Use one feature directory with:

- `.scratch/<change-slug>/change.md` — date, type (bug fix / UI tweak),
  diagnosis and scope, links to commits/files
- A design note: `.scratch/<change-slug>/design.md` for any UI-impacting change
  (or an explicit "No UI impact" line in `change.md` / an explicit interim
  record when no canonical Figma URL exists)
- A verification checklist and gate record — what actually ran, what was
  compressed, the risk, and the owner's decision — in `change.md` or
  `docs/quality-audit/<release>.md`

Then `/implement` and verify, including for UI changes: desktop + mobile 390 px
viewport, no horizontal overflow, modals fit and scroll inside the viewport,
keyboard/Esc/close/focus behavior, and a11y basics (labels, roles, contrast,
not color-only cues). Full stages remain available when the change grows.

### Release integrity

Release artifacts must agree end to end: `package.json`/lockfile,
`APP_VERSION` and `MANUAL_VERSION`, manual PDF, `CHANGELOG.md`,
`docs/releases/<v>.md`, git tag, GitHub Release with notes, and tracker
status/map. Run the repo's release check (`scripts/release-check.mjs` if
present) before claiming a release. Published `.scratch/<feature>/` directories
and `issues-map.json` are tracked in git; feature-bearing releases need linked
feature artifacts or an explicit recorded small-change note.

### Design record rule

No UI code before a design record exists. If the repo has no canonical Figma
URL, `design.md` must explicitly say it is an interim design record and record
the owner follow-up; `/lifecycle` flags this open follow-up instead of silently
accepting `design.md` as final. When a canonical Figma file exists, the design
frame is the design of record.

### Hard rules

- **Quality gates always run.** Stages 6 and 8 may be compressed for small work,
  but never skipped silently. If skipped or compressed, state the risk and record
  the owner's decision under `docs/quality-audit/` (or the change's gate record).
- **Artifacts must be fresh.** A spec from last week with code from today is a
  finding, not a green light. Check dates, not just presence.
- **No UI code before design.** Stage 3 (design doc + design file, or explicit
  interim record + owner follow-up) must exist before UI implementation.
- **Agents without a stage skill** say so and offer the closest available
  alternative; they never fake a stage.
- **Bug-fix-only work** skips stages 1–4: diagnose, record the change/design
  note, verify, then `/implement`; record any compressed gate decision.
- **Tracker artifacts are valid before the frontier.** Plain `Status:`/`Area:`/
  `Blocked by:` metadata, allowed values, resolvable blockers, canonical
  `issues-map.json` slugs, and tracked published feature directories.
- **Starters are not specs.** A starter pack from `/new-project` carries layout
  and components with dummy data. Features still come from stages 1–2.

Tracker conventions live in `docs/agents/issue-tracker.md`; triage roles in
`docs/agents/triage-labels.md`; glossary/ADR rules in `docs/agents/domain.md`.
On first install run `/setup-lifecycle` to create them.
<!-- lifecycle-contract:end -->
