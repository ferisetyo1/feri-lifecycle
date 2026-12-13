# Discovery: feri-lifecycle

**Status:** settled 2026-12-13

## Problem

The 9-stage lifecycle works in `portal-akademi`, but it is spread across
`.opencode/skills/` (feri-authored stages), `.agents/skills/` (third-party Matt
Pocock stages), slash commands, and project-specific `docs/agents/*` + `AGENTS.md`
rules. Reusing it in another repo or another agent means copying half a dozen
pieces and losing the ones that do not carry over.

## Users

- Feri, starting a new project or another agent session, who wants the same
  lifecycle without re-assembling it.
- Any of OpenCode, Claude Code, Codex, Antigravity, Kiro, Cursor, Copilot — all
  read the open `<dir>/SKILL.md` format, but from different folders.

## Solution direction

One public GitHub repo, `feri-lifecycle`, installed with `npx skills add`, that
ships:

- the router (`lifecycle`) and all nine stage skills, feri-authored and
  self-contained (no Matt Pocock dependency for stages 2, 5, 7, 8, 9);
- `setup-lifecycle`, the local equivalent of `/setup-matt-pocock-skills`, which
  writes `docs/agents/*` and appends the `AGENTS.md` contract;
- optional slash-command wrappers for OpenCode/Claude;
- a single canonical `skills/` source; the `skills` CLI links it into
  `.agents/skills/`, `.claude/skills/`, and `.kiro/skills/` per agent.

## Alternatives considered

| Option | Why rejected |
| ------ | ------------ |
| Ship only the router | Stages 2, 5, 7, 8, 9 would still depend on third-party skills. |
| Vendor Matt Pocock's skills | Licence/staleness risk; the user chose feri rewrites. |
| Symlink-only layout (`--copy` avoided) | Windows needs Developer Mode/admin; `npx skills` handles linking plus copy fallback. |
| Bundle a custom installer script | `npx skills add` already installs and links across ~80 agents; a script duplicates it. |
| Keep `/setup-matt-pocock-skills` as a hard prerequisite | Breaks self-containment; a local `setup-lifecycle` is compatible and sufficient. |

## Success measures

- `node scripts/validate.mjs` passes for every skill.
- `npx skills add <owner>/feri-lifecycle --list` lists all stage skills.
- A fresh repo can go discovery → release using only this repo, with `docs/agents/*`
  created by `setup-lifecycle`.

## Open questions

- ~~GitHub owner/name to publish under~~ — resolved: `ferisetyo1/feri-lifecycle`,
  public, MIT.
- Discovery in `npx skills find` depends on install telemetry; nothing else to
  submit. Share the install command directly in the meantime.
