---
name: setup-lifecycle
description: >-
  One-time project setup for the feri lifecycle: configure the issue tracker,
  triage labels, and domain docs; append the lifecycle contract to AGENTS.md;
  install optional slash commands; and verify the stage skills are installed.
  This is the feri equivalent of /setup-matt-pocock-skills and is compatible
  with it. Run on first install, or when a project has no docs/agents/ yet.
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

### 0. If the repository has no code yet

No `package.json` and no `src/`: offer `/new-project` first — it asks which
starter pack (template) to use, scaffolds it, and reports back here. Do not
scaffold application code from this skill.

### 1. Verify the skills are present

Look for the stage skills in the agent's skill directory (`.agents/skills/`,
`.claude/skills/`, `.kiro/skills/`, `.opencode/skills/`, or the global
equivalent). Report which of `new-project`, `lifecycle`, `brainstorming`,
`to-spec`, `ux-design`, `architecture`, `to-tickets`, `quality-audit`,
`implement`, `tdd`, `code-review`, `ui-review`, `accessibility-review`,
`release-docs` are missing, and the install command to fix it:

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
feature directory layout, file names, numbering rule, `Status:` lines, frontier
definition, and the "publish" / "fetch" operations the skills rely on.

### 3. Write the triage vocabulary

Write `docs/agents/triage-labels.md` mapping the five canonical roles
(`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`,
`wontfix`) to the project's actual label strings or `Status:` values. Do not
invent a different vocabulary — the stage skills speak these five roles.

### 4. Write the domain conventions

Write `docs/agents/domain.md`: where `GLOSSARY.md` and `docs/adr/` live, how the
skills should read them, and the rule that ADR conflicts are surfaced, never
silently overridden. If the project has no glossary or ADRs, say so and let
`/brainstorming` and `/architecture` create them lazily.

### 5. Append the lifecycle contract

Append the `lifecycle-contract` block from this skill's
`references/agents-contract.md` to the project root `AGENTS.md` if it is not
already there. Use the `<!-- lifecycle-contract:start -->` /
`<!-- lifecycle-contract:end -->` markers so re-runs are idempotent.

### 6. Optional: slash commands

If the agent supports command files (OpenCode `.opencode/commands/`, Claude Code
`.claude/commands/`), offer to copy the repo's `commands/*.md` there. Agents that
invoke skills by name (Codex `$skill`, Antigravity `/`, Kiro `/`) need nothing.

### 7. Report

End with: the tracker chosen, the files written, any missing skills, and the
first command — `/brainstorming` for a new feature, or `/lifecycle` if the
project already has features.

## Boundaries

- Only create or update `docs/agents/*` and the marked `AGENTS.md` block. Never
  touch application code, tests, or CI. Scaffolding a new app is `/new-project`'s
  job, not this skill's.
- Never overwrite an existing `docs/agents/*` file silently — read it and update
  in place, preserving project-specific decisions.
- This skill configures conventions; it does not run a lifecycle stage.
