---
name: architecture
description: >-
  Stage 4 of the software development lifecycle: database schema, API
  contracts, module structure, and security boundaries for a feature. Consumes
  the spec's implementation decisions and existing ADRs; writes a per-feature
  architecture doc plus ADRs for irreversible decisions, then hands off to
  to-tickets. Use when the user invokes /architecture, or asks for
  system/database/API/security design before tickets are broken down.
---

# Architecture (Lifecycle Stage 4)

Turn the spec's implementation decisions into a concrete technical shape. The
spec owns *what* and *why*; this skill owns the *how* at the system level. It
reuses two vocabularies instead of inventing them:

- **Module shape**: small interface, deep implementation, reachable only through
  its entry-point file; prefer existing seams to new ones. If the optional
  `codebase-design` skill is installed, load it as the reference; otherwise use
  these terms directly.
- **Decision recording**: irreversible choices become ADRs; fuzzy terms go back
  to the glossary process, not silently defined here. If the optional
  `domain-modeling` skill is installed, use its ADR format; otherwise follow the
  numbering and format of existing ADRs in `docs/adr/`.

## Context first

- The spec (`.scratch/<feature-slug>/spec.md`), especially **Implementation
  Decisions** and **Testing Decisions** — the architecture refines them, never
  contradicts them without flagging the conflict.
- Existing `GLOSSARY.md` and `docs/adr/` — respect settled decisions; conflicts
  are raised, not overridden.
- Existing data layer: schema, migrations, ORM patterns, naming conventions.
- Existing modules and their entry points (prior art for where new code belongs).
- Design doc if stage 3 ran: page inventory routes with permission gates feed the
  API and security sections directly.

## Process

### 1. Module structure

Map the feature onto modules using the deep-module vocabulary: each new module
small-interface, deep implementation, reachable only through its entry-point
file. Prefer existing seams to new ones (the spec's Testing Decisions usually
named them — build the modules so those seams stay the highest ones).

### 2. Data design

Schema changes as concrete DDL-level decisions: tables, columns, types,
constraints (unique/FK/check), indexes on hot paths, nullable and default
postures, money/enum/timezone handling per existing conventions. Migration
strategy: expand–contract for renames/retypes; destructive changes only with a
stated rollback note.

### 3. API contracts

Per endpoint: method, path, request/response shape, auth requirement, error
semantics. Derive from the page inventory's routes when stage 3 ran; every
permission-gated screen must have its server-side enforcement point named here
(UI gating is never the enforcement).

### 4. Security boundaries

Trust boundaries of the feature: authentication requirements, authorization
checks and where they live (centralized vs per-module — name the actual
mechanism), tenant/institution scoping strategy if the app is multi-tenant,
secret handling, input validation posture. Align with existing patterns; gaps in
existing coverage are stated as risks for the quality gate to confirm, not fixed
silently (this skill may be run pre-implementation).

### 5. Reliability notes

Only what the spec implies: transaction boundaries, idempotency keys,
webhook/queue semantics, retry and timeout expectations. Enough for `/to-tickets`
to slice and for the quality audit to verify later.

### 6. Write the architecture doc

Save as `.scratch/<feature-slug>/architecture.md` (update in place on re-run):
module map, data design, API contracts, security boundaries, reliability notes,
**Prefactoring opportunities** (mechanical changes that make implementation
easier — `/to-tickets` looks for exactly these), and **Open questions**.

### 7. Record ADRs

Decisions that are hard to reverse and constrain future work (new bounded
context, new data store, cross-module contract, tenant-isolation mechanism)
become ADRs in `docs/adr/`, following the numbering and format of existing ones.
The architecture doc references them; it does not inline them.

### 8. Hand off

Next stage: `/to-tickets` (stage 5), pointing it at the spec and the
architecture doc. Quality gate between planning and implementation:
`/quality-audit spec` (stage 6). Status check: `/lifecycle`.

## Boundaries

- No tickets, no code, no UI design.
- No invented requirements: every contract traces to a user story via the spec;
  open questions exist for what is not settled.
- Don't restate the spec — reference it.
