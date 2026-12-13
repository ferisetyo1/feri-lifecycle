# Phase 3 — Audit Prompt Template

Generate one prompt file per planned audit area, saved as
`docs/quality-audit/prompts/<area>-audit.md`. The prompt is executed by a
reviewer subagent (or sequentially in-session), so it must be self-contained:
the reviewer has no memory of your discovery work.

Test for quality: **if the prompt could apply unchanged to a different
repository, it is too generic — rewrite it** with concrete paths, names, and
suspicions from this codebase.

## Template

```markdown
# <Area> Audit — <Project Name>

## Reviewer role
You are a <persona: e.g. security reviewer specializing in multi-tenant SaaS>.
You are auditing <area>. You are READ-ONLY: do not modify, create, or delete
any file; do not run destructive commands; do not write code or tests. Your
only output is the findings report described below.

## Scope and context
Read these files first (exact paths):
- <path> — <why it matters / what to look for in it>
- <path> — <...>

Relevant project facts (verified by the audit orchestrator):
- <fact with file path, e.g. "Payments go through app/lib/payments/gateway.ts,
  which trusts an unverified signature flag">
- <stack fact, e.g. "Postgres 16 via Drizzle ORM, no row-level security enabled">

Out of scope: <other audit areas / files covered by other reviewers>

## Specific concerns (derived from the implementation)
1. <concern anchored in real code, e.g. "The webhook route
   app/api/webhooks/route.ts:42 constructs the event from the request body
   before verifying the signature — can an attacker inject arbitrary events?">
2. <...>

Do not limit yourself to these concerns; report anything else you find in
scope, but every finding must cite evidence.

## Expected evidence
For each finding, provide the exact evidence: code excerpt with file path and
line numbers, an executed command with its real output, or a trace through
the code (file A:line → file B:line → ...). Evidence you did not produce is
not evidence.

## Verification procedure
1. <step, e.g. "Trace how tenant_id is derived in middleware X for routes A–C">
2. <step, e.g. "Check every query touching table Y for tenant scoping">
3. <step — only if safe and read-only, e.g. "Run `npm run typecheck` and
   record the real output"; NEVER destructive commands>

## Severity criteria (calibrated to this project)
- **Critical** — <project-specific consequence, e.g. "cross-tenant data
  exposure or unauthorized money movement">
- **High** — <e.g. "privilege escalation, data corruption, or a broken
  invariant on a critical business rule">
- **Medium** — <e.g. "reliability gaps: unhandled failure modes in paths with
  real traffic">
- **Low** — <e.g. "maintainability and consistency issues">

## Output format
Produce ONLY a findings report:
1. Per finding, use this exact schema:
   - `id`: <AREA>-<NN> (e.g. SEC-01)
   - `severity`: Critical | High | Medium | Low
   - `category`: <category>
   - `classification`: Confirmed defect | Potential risk | Missing verification | Accepted trade-off
   - `description`: one paragraph
   - `files`: path:line references
   - `evidence`: excerpt / command output / trace
   - `reproduction`: concrete scenario (or "not reproduced" for potential risks)
   - `expected`: what should happen
   - `actual`: what happens
   - `remediation`: recommended fix, description only
   - `verification`: how to confirm the fix later
2. A short "Coverage" note: what you examined and what you could not examine
   (with the reason).
3. Nothing else. Do not modify any files.
```

## Notes for the orchestrator

- Point at specs and tickets by reference (`.scratch/<feature>/spec.md`,
  `issues/NN-<slug>.md`, or the tracker reference) rather than pasting their
  text; reviewers read the source of truth directly.
- Fill the "Specific concerns" section from Phase 2 planning and your own
  reading — at least two concrete, code-anchored concerns per prompt. If you
  cannot name concrete concerns, the area probably doesn't need its own audit.
- Keep scopes disjoint across prompts when you intend to run reviewers in
  parallel; overlapping scopes must be run sequentially.
- Include the safety rules verbatim in every prompt — reviewers do not
  inherit this skill.
- A prompt may include *read-only* test/typecheck commands when running them
  is safe in this repository; the reviewer must record real output.

## Checkpoint variants

The prompt shape changes with the audit checkpoint (SKILL.md → Invocation;
details in `workflow-integration.md`):

- **`spec` (pre-implementation)**: the artifact under audit is the spec
  itself. The reviewer role is a product/architecture reviewer; evidence is
  the spec text, ADR and glossary consistency, and seam choices (prefer
  existing, highest seams per the project's testing conventions). No code
  evidence exists, so classifications lean on Missing verification and
  Potential risk, and findings target spec amendments rather than code.
- **`ticket <ref>` (during implementation)**: scope is one ticket's
  implementation. The prompt cites the ticket path, and the verification
  procedure verifies each acceptance criterion with one piece of evidence
  per criterion.
- **full / final (post-implementation)**: standard code audit. State
  explicitly that diff-level Standards and Spec axes are out of scope (the
  `code-review` skill owns them; consume its report instead) so reviewers
  don't duplicate that review. System-level requirement compliance — the
  whole implementation against the spec and every ticket's acceptance
  criteria — stays in scope.
