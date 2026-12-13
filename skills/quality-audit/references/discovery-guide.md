# Phase 1 — Discovery Guide

Goal: a factual model of the project, built from the repository itself.
Record everything with file paths so later phases can cite evidence.

## Step 0 — Consume existing sources of truth (before scanning code)

The written record beats a code scan wherever it exists. Read it first,
reuse it, and cite it by pointer; only scan code for what it doesn't answer.

- **Agent docs**: `docs/agents/issue-tracker.md`, `triage-labels.md`,
  `domain.md` (or whatever the repo's instruction files point to). They fix
  the tracker conventions, triage-label vocabulary, and doc layout — the
  audit must follow them when writing tickets or comments.
- **Domain vocabulary**: `GLOSSARY.md` and `docs/adr/` — the terms every
  finding and ticket must use; documented trade-offs become
  `Accepted trade-off` findings with the ADR cited.
- **Specs and tickets**: the configured tracker (local markdown under
  `.scratch/<feature>/` — `spec.md` plus `issues/NN-<slug>.md` — or native
  issues). This is the requirements baseline for Phase 2; never invent
  requirements the specs don't state. Tickets marked done still get their
  acceptance criteria checked against the code.
- **Standards**: `CODING_STANDARDS.md`, `CONTRIBUTING.md` when present — the
  Standards review axis already enforces these; don't re-review them.
- **Prior artifacts**: an existing `docs/quality-audit/` (update in place,
  re-audit only what changed), code-review reports (PR comments,
  integration-branch notes), retro outputs.

Token economy applies inside subagents too: hand reviewers pointers, not
pasted copies, and bound scans to what the written record leaves open.

## What to inspect (in priority order)

### 1. Project instructions and conventions
Look for agent instruction files and domain docs. Names vary by project —
discover them, don't assume: `AGENTS.md`, `CLAUDE.md`, `GLOSSARY.md`,
`docs/agents/*.md`, `docs/adr/*`, `CONTRIBUTING*`, `README*`, plus any
directory the instructions themselves point to (issue trackers, specs,
triage labels). These define terminology, documentation locations, and rules
you must follow for the rest of the audit. Step 0 read the content; this
step records the pointers for later phases.

### 2. Repository structure
- Top-level layout and module boundaries.
- Monorepo/package structure if present.
- `git log --oneline -50` and churn per directory (`git log --format= --name-only | sort | uniq -c | sort -rn | head`) — high churn + low tests = high risk.

### 3. Stack and versions
Manifests: `package.json` (+ lockfile name), `pyproject.toml`/`requirements*.txt`,
`go.mod`, `Cargo.toml`, `pom.xml`/`build.gradle*`, `composer.json`,
`Gemfile`, `*.csproj`. Record:
- Language/runtime versions and support status.
- Framework versions — read any local framework docs/deprecation notices the
  tooling ships (e.g. bundled docs directories) rather than trusting memory.
- Version drift between packages in the same stack.

### 4. Requirements and PRD
Search for: `PRD*`, `spec*`, `requirements*`, `docs/` feature pages,
`.scratch/`-style ticket folders, TODO/FIXME density, changelogs, roadmap
files, milestone/issue exports. Note per requirement: stated behavior, status
(implemented/partial/absent), and where it is or isn't implemented.

### 5. Architecture documentation
ADRs, diagrams-as-code (`*.mmd`, `*.puml`, `*.drawio`), `docs/architecture*`,
service boundaries, deployment topology notes. Flag docs that contradict code.

### 6. Data layer
- Schema files, migrations directories, ORM models/entities.
- Look for: constraints, indexes on hot paths, cascade rules, enum/check
  constraints vs. loose text columns, nullable-by-default columns, timezone
  handling, money as float.

### 7. API surface
- Route/controller definitions, OpenAPI/GraphQL/protobuf contracts.
- Compare documented contracts against actual handlers.

### 8. Authentication and authorization
- Session/token issuance, refresh, revocation.
- Middleware/interceptor coverage per route: find routes that bypass auth.
- Role/permission model: where decisions are made, whether checks are
  centralized or scattered.
- Multi-tenancy isolation if present (tenant scoping in queries).

### 9. Tests
- Locations, frameworks, and how they're run.
- Read a sample of tests per module: are they meaningful or tautological?
- Map which Phase 2 business rules have any test at all.
- Note test configuration (coverage thresholds, timeouts, external deps).

### 10. CI/CD
- Pipeline configs (`.github/workflows/`, `.gitlab-ci.yml`, `.circleci/`, etc.).
- What quality gates actually run (lint, typecheck, tests, coverage, security
  scanning) vs. what is only aspirational.

## What to skip

- `node_modules`, `.venv`, `vendor`, `target`, `dist`, `build`, `out`,
  `.next`, `.nuxt`, `.turbo`, `.cache`, generated migrations snapshots,
  lockfile contents, `coverage/`.
- Vendored or copied third-party code (audit it only if the project patched it).
- Binary assets, media, large data dumps.

## Techniques

- Use exploration subagents for breadth when the repo is large; keep the
  high-risk files (money, auth, concurrency) for direct reading.
- Use code search for cross-cutting concerns: `transaction`, `lock`, `retry`,
  `idempoten*`, `webhook`, `secret`, `password`, `admin`, `raw`/`exec` SQL.
- Keep a running list of *facts discovered* with paths — Phase 3 prompts are
  built from this list.
