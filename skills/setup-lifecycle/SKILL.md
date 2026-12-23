---
name: setup-lifecycle
description: >-
  One-time project setup for the feri lifecycle: configure the issue tracker,
  triage labels, and domain docs; append the lifecycle contract to AGENTS.md;
  install optional slash commands; offer tracker/release validation templates;
  and verify the stage skills are installed. This is the feri equivalent of
  /setup-matt-pocock-skills and is compatible with it. Run on first install, or
  when a project has no docs/agents/ yet.
disable-model-invocation: true
metadata:
  opencode/autoinvoke: false
---

# Setup Lifecycle

Wire the installed lifecycle skills into a project's conventions. This is the
project-side half of the install; the skills themselves are installed by
`npx skills add`. Run once per repository.

If `/setup-matt-pocock-skills` is installed, either skill configures the same
`docs/agents/` contract — run one, not both. If it is not installed, this skill
replaces it.

## Process

### 1. Verify the skills are present

Look for the stage skills in the agent's skill directory (`.agents/skills/`,
`.claude/skills/`, `.kiro/skills/`, `.opencode/skills/`, or the global
equivalent). Report which of `lifecycle`, `brainstorming`, `to-spec`,
`ux-design`, `architecture`, `to-tickets`, `quality-audit`, `implement`, `tdd`,
`code-review`, `ui-review`, `accessibility-review`, `release-docs` are missing,
and the install command to fix it:

```bash
npx skills add ferisetyo1/feri-lifecycle --skill '*' -a <agent> -y
```

Do not pretend a missing skill exists; the router degrades gracefully and says so.

### 2. Choose the issue tracker

Ask which tracker the project uses:

- **Local markdown (default)** — specs and tickets under `.scratch/<feature>/`.
- **GitHub / Linear / other** — the project already has a tracker.

Write `docs/agents/issue-tracker.md` describing the chosen one, following the
conventions in this skill's bundled `references/issue-tracker.md` template:
feature directory layout, file names, numbering rule, canonical plain
`Status:` / `Area:` / `Blocked by:` ticket frontmatter (allowed values and
blocker reference rule: ticket filename or map slug), canonical
`issues-map.json` slug → issue-number schema, `spec`/`ticket`/`area:*`/`done`
labels, publish/close/fetch operations, frontier definition, and the rule that
published `.scratch/<feature>/` directories (and maps) must be tracked in git.

Check reality before writing: `git remote -v` decides whether a GitHub section
applies; never copy a "no remote yet" note into a repo that has one. On existing
docs, update in place instead of overwriting project-specific decisions.

### 3. Write the triage vocabulary

Write `docs/agents/triage-labels.md` mapping the five canonical roles
(`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`,
`wontfix`) to the project's actual label strings or `Status:` values, and list
the `area:<slug>` labels used with `Area:`. Include `done` as the verified
completion status/label. Do not invent a different vocabulary — the stage
skills speak these five roles.

### 4. Write the domain conventions

Write `docs/agents/domain.md`: where `GLOSSARY.md` and `docs/adr/` live, how the
skills should read them, and the rule that ADR conflicts are surfaced, never
silently overridden. If the project has no glossary or ADRs, say so and let
`/brainstorming` and `/architecture` create them lazily.

### 5. Append the lifecycle contract

Append the `lifecycle-contract` block from this skill's
`references/agents-contract.md` to the project root `AGENTS.md` if it is not
already there. Use the `<!-- lifecycle-contract:start -->` /
`<!-- lifecycle-contract:end -->` markers so re-runs are idempotent. When the
block already exists, replace only the marked block so the contract stays
fresh; preserve project notes outside the markers. The template covers the
small-change path (change note + design note/interim record + verification
checklist) and the rule that compressed stages 6/8 must still be recorded.

### 6. Optional: validation script templates

Offer, but do not silently write into application code:

- **Tracker check** — `references/tracker-check.mjs` validates plain ticket
  metadata, allowed statuses/areas, blocker references, canonical
  `issues-map.json` keys/numbers, untracked published feature directories, and
  stale "no remote/published" claims. Run it read-only with
  `node <skill-dir>/references/tracker-check.mjs [repoRoot]`; if the user wants
  it in-repo, copy it to `scripts/tracker-check.mjs`.
- **Release check** — `references/release-check.mjs` fails when
  `package.json`, lockfile, `APP_VERSION`/`MANUAL_VERSION`, `CHANGELOG.md`,
  `docs/releases/v<version>.md`, manual PDFs, the quality-gate record, or the
  local tag are out of sync (`--remote` also checks the GitHub Release with
  `gh`; `--pre-tag` allows an untagged pre-release check). The
  `/release-docs` skill owns the full release checklist; recommend copying this
  to `scripts/release-check.mjs` when the user wants a repo-level check.

Only create a script file when the user asks for it; these templates are
read-only suggestions during setup.

### 7. Optional: slash commands

If the agent supports command files (OpenCode `.opencode/commands/`, Claude Code
`.claude/commands/`), offer to copy the repo's `commands/*.md` there. Agents that
invoke skills by name (Codex `$skill`, Antigravity `/`, Kiro `/`) need nothing.

### 8. Report

End with: the tracker chosen, the files written, any missing skills, and the
first command — `/brainstorming` for a new feature, or `/lifecycle` if the
project already has features. If you ran the tracker check, include its
findings (not just "done").

## Boundaries

- Only create or update `docs/agents/*` and the marked `AGENTS.md` block. Never
  touch application code, tests, or CI. Validation scripts are offered as
  templates and written only on explicit request.
- Never overwrite an existing `docs/agents/*` file silently — read it and update
  in place, preserving project-specific decisions.
- This skill configures conventions; it does not run a lifecycle stage.
