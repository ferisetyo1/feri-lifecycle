---
name: new-project
description: >-
  Scaffold a brand-new project from a starter pack: ask which template, copy it,
  rename it, install, and smoke-test it, then hand off to /setup-lifecycle.
  Use when the user starts a new app, asks for a starter/template/boilerplate, or
  wants the toko-pintar UI shell as a starting point.
---

# New Project

stage 0 — before `/brainstorming`. A new repository gets its skeleton from a
**starter pack** (a template folder shipped with this skill), then the lifecycle
contract is wired in by `/setup-lifecycle`.

Starters carry **layout and components only**. They are not features: all data is
dummy on purpose. Never treat a starter as a spec, and never add business logic
while scaffolding.

## 1. Ask which pack

List what is actually installed — never a hardcoded menu:

```bash
ls skills/new-project/templates/
```

For each folder found, read its `README.md` first two sections (stack + what you
get) and present them as options. Always offer a **blank** choice that copies
nothing, for projects whose stack has no pack yet.

If the user already named a pack, skip the question. If the requested stack has
no pack, say so and continue with blank — do not improvise a template.

## 2. Confirm the destination

Ask for, in one message:

- **Destination directory** — empty or non-existent. Never scaffold over files.
- **App name** — the package name and the placeholder brand string.
- **Git** — `git init` or leave as is.

If the destination is not empty, stop and ask. Copying into a dirty directory is
how user work gets destroyed.

## 3. Copy the pack

Copy the pack folder's contents (not the folder itself) into the destination.
Exclude `node_modules/`, `.next/`, `*.tsbuildinfo`, and local env files
(`.env.local`, `.env.*.local`). The pack's `.env.example` and `.gitignore` must
come along — a `*` glob in PowerShell skips dotfiles, so copy dotfiles too.

```bash
# POSIX
cp -r skills/new-project/templates/<pack>/. <dest>/
```

```powershell
# Windows — -Force so hidden files (.env.example, .gitignore) are included
Copy-Item "skills\new-project\templates\<pack>\*" <dest> -Recurse -Force
Copy-Item "skills\new-project\templates\<pack>\.env.example" <dest> -Force
```

## 4. Rename and de-brand

1. `package.json` → `name` = the app name (kebab-case).
2. Replace the pack's placeholder brand strings with the real app name:
   grep for them in the pack README ("Brand strings" section) rather than
   guessing. Typical hits: root and `(app)` layouts, the login page, the sidebar
   footer version label.
3. Set `metadata.title` / `description` in `src/app/layout.tsx`.
4. Leave `lang`, copy, and the rest of the text alone until `/to-spec` says
   otherwise.

## 5. Install and verify

```bash
npm install
npm run build      # must pass before you report success
npm run dev        # smoke-test /, /masuk, and the nav pages
```

Report what you saw, not what you expected. If the build fails, fix it or report
the failure — never claim a green scaffold you did not run.

## 6. Hand off to the lifecycle

Offer `/setup-lifecycle` next: it writes `docs/agents/*`, appends the
`AGENTS.md` contract, and checks the stage skills. Then `/brainstorming` for the
first feature.

If the user declines, say that the stage skills still work but will lack the
project's tracker, triage and domain conventions.

## 7. Report

End with: pack chosen, destination, files created, brand strings replaced,
commands run and their real result, and the next command.

## Boundaries

- **Copy, never move.** The pack under `skills/new-project/templates/` stays
  untouched so the next project can use it.
- **No features.** Dummy data stays dummy; wiring a DB, auth provider, or a
  business page is `/implement` work driven by a spec.
- **No overwrites.** Never write into a non-empty destination, never delete a
  `.git`, and never run `npm install` in the skill repo itself.
- **Report failures.** A starter that does not build is a bug in the pack; name
  it instead of papering over it.

## Adding a starter pack

Drop a folder at `skills/new-project/templates/<pack>/` with:

- a runnable project (it must `build` from a clean clone),
- a `README.md` with the sections "Stack", "What you get", "What is dummy",
  "First commands", "Brand strings" — the skill reads it to describe the option,
- dummy data instead of real integrations, and no secrets, no `node_modules`.

The folder name is the pack name; no registry file to update.
