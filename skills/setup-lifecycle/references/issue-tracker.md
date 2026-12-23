# Issue tracker: local `.scratch` + GitHub Issues

Specs, discovery briefs, designs, architecture notes, and tickets live as
markdown files under `.scratch/<feature-slug>/`. When the repo has a GitHub
remote, published specs and tickets are mirrored to GitHub Issues and mapped in
`.scratch/<feature-slug>/issues-map.json`. The lifecycle skills rely on the
operations described here; keep this file true to the repo's real remote,
labels, and git state.

## Conventions

- One feature per directory: `.scratch/<feature-slug>/`
- Discovery: `.scratch/<feature-slug>/discovery.md`
- Spec: `.scratch/<feature-slug>/spec.md`
- Design: `.scratch/<feature-slug>/design.md` (design file link or explicit
  interim record when no canonical design URL exists)
- Architecture: `.scratch/<feature-slug>/architecture.md` + ADRs in `docs/adr/`
- Tickets: one file per ticket at
  `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01`, never a
  single combined tickets file
- Numbering: a new ticket takes **highest existing number + 1** in that
  feature's `issues/`. Never reuse or renumber an existing file — a collision
  rewrites history an agent may already have cited.
- Small changes (bug fix or small UI tweak) may use
  `.scratch/<change-slug>/change.md` plus `design.md` (or an explicit "no UI
  impact" note) and a recorded verification/gate decision, per the lifecycle
  contract. They still must be tracked in git.
- Ticket map: `.scratch/<feature-slug>/issues-map.json` — see the canonical
  schema below.
- Published feature directories and their maps **must be tracked in git**.
  `.scratch/` is never gitignored; an untracked feature directory is
  unpublished by definition.

## Ticket frontmatter (canonical)

Use plain lines near the top of each ticket, immediately after the `#` title.
Do not use bold markers (`**Status:**`), `Depends on:`, or free-form prose.

```markdown
# <NN>: <Ticket title>

Status: ready-for-agent
Area: area:backend
Blocked by: none

**What to build:** the end-to-end behaviour this ticket makes work.

- [ ] Acceptance criterion 1
- [ ] Acceptance criterion 2
```

Rules:

- `Status:` — one value from `docs/agents/triage-labels.md`, plus `done` for
  implemented and verified tickets:
  `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`,
  `wontfix`, `done`.
- `Area:` — exactly one `area:<slug>` label, using the area labels registered
  in `docs/agents/triage-labels.md` (for example `area:backend`,
  `area:frontend`, `area:data`, `area:devops`).
- `Blocked by:` — either `none` (exact, no parenthetical text) or a
  comma-separated list of ticket references. Each reference must be either the
  ticket filename stem (`NN-slug`), the filename (`NN-slug.md`), or the
  canonical map slug (`slug`). Bare numbers (`01`), titles, and parenthetical
  notes are invalid. A ticket is on the frontier only when every resolved
  blocker has `Status: done`.
- Spawned remediation tickets use the same frontmatter and the `ready-for-agent`
  status; keep the area label consistent with the finding's area.

## `issues-map.json` (canonical schema)

One map per feature directory, JSON object mapping canonical ticket slug to
GitHub issue number:

```json
{
  "avatar-crop": 19,
  "release-1.0.1": 20,
  "display-preferences": 21
}
```

- Key = ticket filename with the leading `NN-` and `.md` removed.
  No `NN-` prefix, no `.md`, no title variants.
- Value = positive integer GitHub issue number; every ticket in the feature has
  exactly one entry once published, and issue numbers are unique across the
  repo.
- No stale keys (map entries must match real ticket files).
- Omit the file only before the first GitHub publish; create/update it in the
  same commit as the published tickets.

## GitHub sync operations

Labels used on GitHub Issues:

- `spec` — a published `spec.md` (one issue per feature)
- `ticket` — a published ticket issue (`NN: <title>`)
- `area:<slug>` — exactly one area label matching the ticket's `Area:`
- `done` — closed/completed and verified ticket
- triage labels (`ready-for-agent`, `ready-for-human`, `needs-triage`,
  `needs-info`, `wontfix`) as mapped in `docs/agents/triage-labels.md`

Operations:

- **Publish**: create/update one issue per ticket with title `NN: <title>`,
  body from the ticket file, labels `ticket`, its `area:*`, and the triage
  status; create/update the `spec` issue from `spec.md` with label `spec`.
  Record each real issue number in `issues-map.json` and commit the feature
  directory and map.
- **Close**: set `Status: done`, add the `done` label, close the GitHub issue
  with a short verification comment, and keep the map entry.
- **Fetch**: read the local ticket/map for normal work; use
  `gh issue view <number>` when a GitHub-only detail or comment is needed.
  `issues-map.json` is the slug → issue-number lookup.
- **Sync check**: compare tickets, map numbers, labels, and issue states; update
  this file's "Published" note when the sync date/state changes. Never leave a
  published feature directory untracked in git.

## Tracker validation

Run the read-only validation script template (from `setup-lifecycle`
references, or copied to `scripts/tracker-check.mjs` on request) or check the
same items manually before trusting a frontier:

- every ticket has plain `Status:`, `Area:`, `Blocked by:` lines and allowed
  values;
- every blocker reference resolves to a ticket filename/stem or map slug;
- every `issues-map.json` uses canonical slug keys, maps every ticket, and has
  unique positive integer issue numbers;
- every feature directory has tracked files (`git ls-files .scratch/<feature>`);
- `docs/agents/issue-tracker.md` does not claim "no remote" when a remote
  exists, nor "all published" while a directory is untracked or inconsistent.

## Frontier

A ticket is on the **frontier** when its `Blocked by:` tickets are all
`Status: done`. Resolve blocker references before computing the frontier; fix
invalid tracker artifacts first so the frontier is not built from bad data.
