# feri-lifecycle

A portable **9-stage software development lifecycle** packaged as Agent Skills.
One set of `SKILL.md` folders, loadable by any AI coding agent that follows the
open Agent Skills standard — OpenCode, Claude Code, Codex, Antigravity, Kiro,
Cursor, GitHub Copilot, and the rest of the ~80 agents supported by
[`skills`](https://skills.sh).

The lifecycle is a **router plus stage skills**: `/lifecycle` reads a feature's
artifacts and names the exact next command. You never guess where you are.

## The nine stages

| # | Stage | Skill | Artifact it produces |
| - | ----- | ----- | -------------------- |
| 1 | Product Discovery | `brainstorming` | `.scratch/<feature>/discovery.md` |
| 2 | Product Specification | `to-spec` | `.scratch/<feature>/spec.md` |
| 3 | UI/UX Design | `ux-design` (+ `figcraft-use`) | `.scratch/<feature>/design.md` + `.fig` |
| 4 | System Architecture | `architecture` | `.scratch/<feature>/architecture.md` + ADRs |
| 5 | Technical Planning | `to-tickets` | `.scratch/<feature>/issues/NN-*.md` |
| 6 | Quality Gate (pre-implementation) | `quality-audit spec` | `docs/quality-audit/` |
| 7 | Implementation | `implement` + `tdd` | tickets `Status: done` + branch |
| 8 | Verification & Review | `code-review`, `quality-audit`, `ui-review`, `accessibility-review` | review reports + findings |
| 9 | Release | `release-docs` (+ `pr`) | `CHANGELOG.md` + release notes |

Every stage is its own skill; the router only recommends, it never runs a stage.
Quality gates (stages 6 and 8) are never silently skipped.

## Install

The repo is installable with the cross-agent `skills` CLI. It writes skills to
each agent's correct directory and links them, so one copy serves every agent.

```bash
# Everything, for every agent the CLI can detect
npx skills add ferisetyo1/feri-lifecycle --all

# Explicit targets (project scope)
npx skills add ferisetyo1/feri-lifecycle --skill '*' \
  -a opencode -a claude-code -a codex -a antigravity -a cursor -a kiro-cli -y

# Global (all projects)
npx skills add ferisetyo1/feri-lifecycle --all -g

# Preview without installing
npx skills add ferisetyo1/feri-lifecycle --list
```

Any public GitHub repo with `skills/<name>/SKILL.md` is a valid source; `npx
skills init` scaffolds the same layout. Fork this repo and swap `ferisetyo1` for
your own account if you maintain your own copy.

### Where each agent reads skills

| Agent | Project dir | Global dir |
| ----- | ----------- | ---------- |
| OpenCode | `.agents/skills/` (also `.opencode/`, `.claude/`) | `~/.config/opencode/skills/` |
| Claude Code | `.claude/skills/` | `~/.claude/skills/` |
| Codex (OpenAI) | `.agents/skills/` | `~/.agents/skills/` |
| Antigravity (Google) | `.agents/skills/` (legacy `.agent/skills/`) | `~/.gemini/config/skills/` |
| Kiro (AWS) | `.kiro/skills/` | `~/.kiro/skills/` |
| Cursor / Copilot | `.agents/skills/` | — |

`.agents/skills/` is the vendor-neutral path read by OpenCode, Codex,
Antigravity, Cursor, and Copilot. The CLI symlinks `.claude/skills/` and
`.kiro/skills/` when those agents are selected, so nothing is maintained twice.

### Manual install (no CLI)

```bash
# 1. Copy the canonical skills once
mkdir -p .agents/skills && cp -r skills/* .agents/skills/

# 2. Link the two agents that insist on their own folder (Linux/macOS)
mkdir -p .claude/skills .kiro/skills
ln -s ../../.agents/skills/* .claude/skills/   # or copy on Windows without Developer Mode
ln -s ../../.agents/skills/* .kiro/skills/
```

On Windows, use `--copy` with the CLI, or copy the folders — symlinks need
Developer Mode or admin.

### Discovery on skills.sh

There is no publish step. [`skills.sh`](https://skills.sh) indexes public repos
from install telemetry, so the skill becomes findable through `npx skills find`
once people install it. Until then, share the install command directly:

```bash
npx skills add ferisetyo1/feri-lifecycle --all
```

## After installing — project setup

Skills are instructions; they still need to know your project's conventions.
Run the bundled setup skill once per repository:

```text
/setup-lifecycle
```

It writes `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md`, and
`docs/agents/domain.md`, appends the lifecycle contract to `AGENTS.md`, and
checks that the stage skills are installed. It is the feri equivalent of
`/setup-matt-pocock-skills` and is compatible with it — if you already use that
skill, run one, not both.

The same configuration can be done by hand from the templates under
[`skills/setup-lifecycle/references/`](skills/setup-lifecycle/references/):

1. **`AGENTS.md`** — append the lifecycle contract from this repo's
   [`AGENTS.md`](AGENTS.md) to your project root. Every agent (OpenCode, Codex,
   Antigravity, Kiro) reads it, including agents that never load a skill.
2. **`docs/agents/issue-tracker.md`** — where specs and tickets live (default
   `.scratch/<feature>/`, local markdown).
3. **`docs/agents/triage-labels.md`** and **`docs/agents/domain.md`** — the five
   triage roles and the glossary/ADR conventions the skills consume.

The bundled `setup-lifecycle` skill writes all three into the target project; the
templates it starts from live in `skills/setup-lifecycle/references/`.

### Optional: slash commands

Skills auto-load from their `description`. Slash commands are sugar for agents
that support them (OpenCode, Claude Code):

```bash
cp commands/*.md .opencode/commands/   # OpenCode
cp commands/*.md .claude/commands/     # Claude Code
```

Codex invokes a skill with `$skill-name` or `/skills`; Antigravity with `/`;
Kiro with `/`. No command files are needed there.

## What is inside

```
skills/
├── setup-lifecycle/      # one-time project setup (tracker, triage, domain, AGENTS.md)
├── lifecycle/            # router: detect stage, recommend next command
├── brainstorming/        # stage 1
├── to-spec/              # stage 2
├── ux-design/            # stage 3
├── figcraft-use/         # stage 3 authoring (optional, needs FigCraft MCP)
├── architecture/         # stage 4
├── to-tickets/           # stage 5
├── quality-audit/        # stages 6 + 8 (+ references/)
├── implement/            # stage 7
├── tdd/                  # stage 7 support
├── code-review/          # stage 8
├── ui-review/            # stage 8
├── accessibility-review/ # stage 8 (+ references/)
├── release-docs/         # stage 9
└── pr/                   # stage 9 support
commands/                 # optional slash wrappers
docs/discovery.md         # why this repo exists and what was decided
AGENTS.md                 # lifecycle contract to append to a project
```

Every skill here is self-contained: stages 2, 5, 7, 8 and the PR helper are
feri-authored, so the suite has **no third-party skill dependency**. The only
external requirement is the FigCraft MCP for `figcraft-use`, which is optional.

## Design notes

- **One source, many agents.** Skills live once under `skills/`; the CLI links
  them into `.claude/skills/` and `.kiro/skills/` where required.
- **Artifacts over memory.** Every stage is proved by a file on disk with a
  freshness check, not by a claim in chat.
- **Gates stay.** Stages 6 and 8 can be compressed for tiny work, but never
  disappear silently — the risk is named and the decision recorded.
- **Subagents are an optimization, not a requirement.** Skills that mention
  parallel reviewers degrade to a single-context pass on agents without them.

## License

MIT — see [LICENSE](LICENSE). If you publish under a different name, change the
copyright holder in `LICENSE` and the `license` field in `package.json`.
