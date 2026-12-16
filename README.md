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
| 0 | Project Skeleton (new repos only) | `new-project` (+ `setup-lifecycle`) | a project that builds, from a starter pack |
| 1 | Product Discovery | `brainstorming` | `.scratch/<feature>/discovery.md` |
| 2 | Product Specification | `to-spec` | `.scratch/<feature>/spec.md` |
| 3 | UI/UX Design | `ux-design` (+ `figcraft-use`) | `.scratch/<feature>/design.md` + design file (Figma / `.fig`) |
| 4 | System Architecture | `architecture` | `.scratch/<feature>/architecture.md` + ADRs |
| 5 | Technical Planning | `to-tickets` | `.scratch/<feature>/issues/NN-*.md` |
| 6 | Quality Gate (pre-implementation) | `quality-audit spec` | `docs/quality-audit/` |
| 7 | Implementation | `implement` + `tdd` | tickets `Status: done` + branch |
| 8 | Verification & Review | `code-review`, `quality-audit`, `ui-review`, `accessibility-review` | review reports + findings |
| 9 | Release | `release-docs` (+ `pr`) | `CHANGELOG.md` + release notes |

Every stage is its own skill; the router only recommends, it never runs a stage.
Quality gates (stages 6 and 8) are never silently skipped.

Stage 0 is optional and only for a repository with no code yet: `/new-project`
asks which starter pack to scaffold, then `/setup-lifecycle` wires the
conventions into the fresh skeleton. Existing repos start at stage 1.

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

## Required for stage 3: a design MCP (Figma or FigCraft)

Stage 3 (`/ux-design`) can run on text wireframes alone, but the recommended flow
authors real frames. That needs **one** design MCP server wired into your agent:

| Path | MCP server | When |
| ---- | ---------- | ---- |
| Figma-first (recommended) | `figma` — remote, `https://mcp.figma.com/mcp` | Project design of record lives in Figma |
| FigCraft-first | `figcraft` — `figcraft-cli mcp` | Design from scratch locally, then import the `.fig` into Figma |

Without one of them, `/ux-design` writes flows, page inventory and ASCII
wireframes only; `figcraft-use` is skipped and no code stage is blocked.

### Option A — Figma MCP (remote)

Requires a Figma plan that includes MCP access and a client listed in the
[Figma MCP catalog](https://www.figma.com/mcp-catalog). Recommended: install the
Figma plugin for your client — it adds the server and Figma's skills in one step.

Manual setup, add an **HTTP/remote** server with URL `https://mcp.figma.com/mcp`,
then sign in to Figma and click **Allow access**.

```bash
# Claude Code
claude mcp add --transport http figma https://mcp.figma.com/mcp

# Codex
codex mcp add figma --url https://mcp.figma.com/mcp
```

```jsonc
// OpenCode — ~/.config/opencode/opencode.json
// (OpenCode 2 nests entries under "mcp.servers"; 1.x puts them under "mcp")
{
  "mcp": {
    "servers": {
      "figma": { "type": "remote", "url": "https://mcp.figma.com/mcp", "enabled": true }
    }
  }
}
```

Cursor, VS Code, Gemini CLI and Xcode have per-client guides in the
[Figma MCP setup article](https://help.figma.com/hc/en-us/articles/32132100833559).
The **desktop** server (Figma app → Preferences → enable Dev Mode MCP server,
`http://127.0.0.1:3845/mcp`) also works for reading designs; writing to the
canvas needs the remote server.

Verify: ask the agent `Use the Figma MCP server's whoami tool.` — it returns the
connected account.

### Option B — FigCraft MCP (local)

1. Install FigCraft desktop from [figcraft.net](https://figcraft.net); it ships
   `figcraft-cli`.
2. Register the server, pointing `--automation-read-root` /
   `--automation-write-root` at your project so file writes stay inside the repo.

```jsonc
// OpenCode — ~/.config/opencode/opencode.json
{
  "mcp": {
    "servers": {
      "figcraft": {
        "type": "local",
        "command": [
          "C:\\Program Files\\ArtCraft\\FigCraft\\figcraft-cli.exe",
          "mcp",
          "--when-closed", "launch",
          "--automation-read-root", "C:\\Users\\you\\Project",
          "--automation-write-root", "C:\\Users\\you\\Project"
        ],
        "cwd": "C:\\Users\\you\\Project",
        "pool": true
      }
    }
  }
}
```

```jsonc
// Any other MCP client (Claude Code .mcp.json, Claude Desktop, Cursor)
{
  "mcpServers": {
    "figcraft": { "command": "figcraft-cli", "args": ["mcp"] }
  }
}
```

The headless server needs no open window. Verify: ask for `inspect_document` —
an empty page tree means the connection works.

Once either server is connected, this repo's `figcraft-use` skill (Option B) or
the Figma skills (Option A) take over stage 3 authoring.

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

## Starter packs (new projects only)

For a repository with no code, `/new-project` asks which template to use:

```text
/new-project
```

It lists the packs installed under `skills/new-project/templates/`, copies the
chosen one into an empty directory, renames the package and brand strings,
installs, and runs `npm run build` plus a dev smoke test. Then it hands off to
`/setup-lifecycle`.

| Pack | Stack | Included |
| ---- | ----- | -------- |
| `nextjs-toko-pintar` | Next.js 16 · React 19 · TypeScript · Tailwind 4 · Neon (optional) | Admin shell (collapsible sidebar, mobile drawer, top bar, skip link), 28 UI primitives, two-panel login, dashboard / produk / laporan / pengaturan pages with dummy data, `db/setup.mjs`, promo flyer |
| *(blank)* | any | Nothing. Pick it when no pack matches, so you are never pushed into a stack you did not choose. |

Dummy data is deliberate: a starter proves layout, tokens and conventions, never
features — those still come from stages 1–2. Add a pack by dropping a folder with
a `README.md` under `skills/new-project/templates/`; the folder name is the pack
name, and there is no registry file to update.

## What is inside

```
skills/
├── new-project/          # stage 0: scaffold from a starter pack (templates/)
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
external requirement is a design MCP for stage 3 authoring — **Figma** or
**FigCraft**; see [Required for stage 3](#required-for-stage-3-a-design-mcp-figma-or-figcraft).
Text-wireframe-only designs need neither.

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
