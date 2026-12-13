---
name: quality-audit
description: >-
  Autonomous, project-aware quality audit of the current repository. Discovers
  the stack, requirements, architecture, and tests; generates project-specific
  audit prompts; runs read-only reviewer agents; and produces evidence-based
  findings and reports under docs/quality-audit/. Runs as workflow checkpoints
  (pre-implementation spec audit, ticket-level checks, post-implementation
  audit, final verification) and consumes existing specs, tickets, and project
  instructions as its sources of truth. Use when the user invokes
  /quality-audit, or asks for a "quality audit", "audit this repo", "run a
  quality review", or a comprehensive evidence-based quality assessment.
---

# Quality Audit

Run an autonomous, read-only quality audit of the current repository. The audit
is **project-aware**: everything you plan and every prompt you generate must be
derived from what this specific repository actually contains. Never apply a
generic checklist blindly and never hardcode assumptions about the domain.

Supporting references (relative to this skill's base directory):

| File | Read when |
| ---- | --------- |
| `references/discovery-guide.md` | Phase 1 — what to inspect and what to skip |
| `references/prompt-template.md` | Phase 3 — structure of a generated audit prompt |
| `references/finding-template.md` | Phase 5 — finding format, severity, evidence rules |
| `references/report-templates.md` | Phase 6 — the output report skeletons |
| `references/workflow-integration.md` | Any run inside the engineering workflow: checkpoint modes, consuming specs/tickets, avoiding duplicate review, remediation-ticket conversion |

## Non-negotiable safety rules

Apply these for the entire run, including inside every subagent you spawn:

1. **Read-only audit.** Never modify, create, or delete application source
   code, configuration, or tests. The only files you may write are the audit
   outputs under `docs/quality-audit/`.
2. **Never invent findings.** Every finding must trace to code you or a
   reviewer actually read, or a test command you actually executed. Mark
   anything uncertain as a potential risk, not a confirmed defect.
3. **Never claim tests passed without executing them.** Record the exact
   command, exit status, and relevant output for every test you report.
4. **Never expose secrets.** Do not copy credentials, tokens, or keys into
   prompts, reports, or subagent tasks. Refer to them as
   `<redacted: env var name>` and flag exposure as a finding if secrets are
   committed.
5. **Never run destructive commands.** No writes to databases, no
   `drop`/`migrate` against shared data, no force pushes, no deleting files.
   Running the project's existing read-only checks and test suites is allowed
   and encouraged as evidence.
6. **Never auto-fix findings.** Remediation is a written recommendation only.
7. **Respect existing project instructions.** Read the repository's agent
   instruction files (AGENTS.md, CLAUDE.md, GLOSSARY.md, docs/agents/, ADRs —
   discover them, don't assume names) and follow their conventions for where
   documentation lives and what terminology to use.
8. **Don't duplicate documentation.** If `docs/quality-audit/` already exists,
   read it first and update it in place instead of rewriting from scratch.

## Invocation

The audit runs standalone or as a checkpoint inside the engineering workflow:

- `/quality-audit` — full audit. Standalone, or the **post-implementation
  checkpoint** after a build.
- `/quality-audit spec` — **pre-implementation checkpoint**: audit the
  specification and architecture before any code is written.
- `/quality-audit ticket <path-or-ref>` — **during-implementation
  checkpoint**: quality-check one ticket's implementation against its
  acceptance criteria.
- `/quality-audit final` — **pre-completion checkpoint**: final verification
  across everything the effort delivered.
- `/quality-audit <hint>` — narrows the full audit's scope (a directory,
  feature, or concern such as "auth" or "payments"). Treat the hint as a
  scope constraint, not as a substitute for discovery.

A checkpoint argument selects *which areas get planned*; it never skips
discovery, which reuses existing artifacts first. Record the checkpoint,
scope exclusions, and reasons in `AUDIT_PLAN.md`. See
`references/workflow-integration.md` for what each checkpoint does.

## Integration with the engineering workflow

The build workflow (the lifecycle skills: `brainstorming`, `to-spec`,
`ux-design`, `architecture`, `to-tickets`, `implement`, `tdd`, `code-review`)
owns idea sharpening, specification, design, architecture, ticket breakdown,
implementation, and diff-level review. Quality Audit is a read-only quality
layer over it, not a competing process. Full boundaries and the example
end-to-end workflow: `references/workflow-integration.md`.

Three coordination rules bind every run:

1. **Consume, don't duplicate.** Specs, tickets, `GLOSSARY.md`, ADRs, agent
   docs, and coding standards are the sources of truth. The audit reads them
   and audits the implementation against them; it never writes competing
   specs, invented requirements, or parallel checklists of what the project
   should do.
2. **No duplicate code review.** The two-axis diff review (Standards + Spec)
   belongs to the `code-review` skill. At post-implementation checkpoints,
   consume an existing code-review report and fold its verified findings into
   the findings list; if none exists, recommend running it and exclude the
   diff-level Standards/Spec axes from Quality Audit reviewer scopes.
3. **Findings become tickets, not fixes.** Remediation tickets are published
   to the configured issue tracker using its own conventions, labelled
   `ready-for-agent`, so implementation agents pick them up through the
   existing flow. Publishing tickets is the only write outside
   `docs/quality-audit/`.

## Phase 1 — Project Discovery

Goal: build a factual model of the project before planning anything. Read
`references/discovery-guide.md` for the detailed checklist.

**Step 0 — consume existing sources of truth before scanning code:** read the
project's agent docs (`docs/agents/*`, or whatever its instruction files point
to), the domain vocabulary (`GLOSSARY.md`, ADRs), the configured tracker's
specs and tickets (local markdown under `.scratch/<feature>/` — `spec.md`
plus `issues/NN-<slug>.md` — or native issues), coding standards when
documented, and prior artifacts (an existing `docs/quality-audit/`,
code-review reports, retro notes). Treat them as facts with pointers: reuse
what they state, don't re-derive requirements the specs already fix, and only
scan code where the written record is silent. This reuse is the audit's main
token saving.

Then inspect (code and tooling the written record doesn't already answer):

- Repository structure and module layout (ignore build artifacts,
  `node_modules`, lockfiles, generated/generated-code directories, vendored
  code, caches).
- Technology stack and framework versions from manifests (package.json,
  pyproject.toml, go.mod, Cargo.toml, pom.xml, etc.) — record exact versions
  and any deprecation notices the tooling emits.
- Existing project instructions: agent rule files, domain glossaries, ADRs,
  contribution docs.
- PRD and requirements: look for product specs, `.scratch/`-style issue
  trackers, tickets, feature docs, changelogs, roadmap files.
- Architecture documentation and diagrams-as-code.
- Database schema, migrations, and data models.
- API surface: route definitions, OpenAPI/GraphQL schemas, RPC contracts.
- Authentication and authorization implementation.
- Existing automated tests: locations, frameworks, what they actually cover
  (read them, don't just count them).
- CI/CD configuration: pipelines, quality gates, deploy targets.

Produce an internal discovery summary. If the repository is too large to read
fully, use exploration subagents for breadth and read the highest-risk files
yourself.

## Phase 2 — Audit Planning

From the discovery findings (not from a template), decide what actually needs
auditing:

1. **Implemented features** — list them with the files that implement them.
2. **Missing requirements** — always relative to the specs and tickets found
   in Phase 1, never invented: spec requirements with no implementation,
   tickets marked done whose acceptance criteria don't hold in the code, and
   implementations contradicting documented behavior.
3. **Critical business rules** — money, permissions, data integrity,
   invariants, quotas, anything with legal or correctness consequences.
4. **High-risk modules** — by blast radius, complexity, recent churn, or thin
   test coverage.
5. **Security boundaries** — trust boundaries, entry points, privilege
   transitions, multi-tenancy, session/token handling, file/network I/O.
6. **Reliability and concurrency risks** — shared state, transactions,
   idempotency, retries, race windows, queue/worker semantics, timeouts.
7. **Weak or missing tests** — logic that is untested, only happy-path
   tested, or only tested at the wrong level.

Prioritize the areas by risk. Areas with no relevance to this project are
explicitly skipped and recorded as skipped in the audit plan — do not force
irrelevant audits to exist.

## Phase 3 — Dynamic Prompt Generation (most important phase)

For each planned audit area, generate a dedicated audit prompt from the actual
implementation. Read `references/prompt-template.md` and follow it exactly.
Every generated prompt must specify:

1. **Reviewer role** — the persona and expertise appropriate to the area
   (e.g. security reviewer, data-integrity reviewer, test engineer).
2. **Required context** — the exact files, docs, and prior facts the reviewer
   needs, with paths. Point at specs and tickets by reference
   (`.scratch/<feature>/spec.md`, `issues/NN-<slug>.md`) instead of pasting
   their text, so reviewers read the source of truth directly. Include only
   what is relevant.
3. **Area-specific instructions** — derived from the real code: name the
   actual endpoints, tables, modules, invariants, and suspected weaknesses.
   A prompt that could apply unchanged to a different project is too generic;
   rewrite it until it is project-specific.
4. **Expected evidence** — what constitutes proof for each claim.
5. **Verification procedure** — concrete steps (code reading, trace,
   static check, or safe test execution) the reviewer must perform.
6. **Severity criteria** — calibrated to this project (state the actual
   consequence in business terms).
7. **Output format** — the finding schema from `references/finding-template.md`,
   plus a read-only reminder and the safety rules.

Save each prompt as `docs/quality-audit/prompts/<area>-audit.md` using
meaningful kebab-case names (examples of *style*, not a required set:
`security-audit.md`, `tenant-isolation-audit.md`, `payment-webhook-audit.md`,
`concurrency-audit.md`, `test-quality-audit.md`, `architecture-audit.md`).
Generate prompts **only** for areas relevant to this project.

## Phase 4 — Execute Audit

Run the generated audits with available agents, all on the session's model
(model routing is handled by the environment, not this skill):

- **Parallelism:** run reviewers in parallel only when their scopes are
  independent (disjoint files and no shared conclusions). Otherwise run
  sequentially. If subagents are unavailable in the environment, execute all
  audits sequentially yourself, one prompt at a time.
- **Containment:** every reviewer task explicitly states read-only rules —
  reviewers must not modify code and must not write files. If a reviewer
  attempts or reports a modification, treat that as an audit finding.
- **Review coordination:** the two-axis diff review (Standards + Spec)
  belongs to the `code-review` skill. At post-implementation checkpoints,
  consume any existing code-review report and fold its verified findings into
  the findings list, marked with their source; if none exists, recommend
  running `code-review` and exclude the diff-level Standards/Spec axes from
  Quality Audit reviewer scopes. See `references/workflow-integration.md`.
- **Oversight:** for each completed audit, record in `AUDIT_PLAN.md` that it
  executed, with the agent used. Skipped audits need a recorded reason.
- **Cross-checking:** for Critical and High findings, personally verify the
  cited file paths, line numbers, and evidence against the code before
  accepting them. Reject or downgrade findings whose evidence does not hold.

## Phase 5 — Evidence-Based Findings

Collect all reviewer outputs into a single findings list. Every finding must
include the full schema in `references/finding-template.md`: finding ID,
severity (Critical/High/Medium/Low), category, description, affected files
with line references, evidence, reproduction scenario, expected behavior,
actual behavior, recommended remediation, and verification method.

Classify every finding as exactly one of:

- **Confirmed defect** — you reproduced or directly verified it.
- **Potential risk** — plausible, evidence exists, but not reproduced.
- **Missing verification** — the concern is that there is no test/check
  covering it (state what check is absent).
- **Accepted trade-off** — a deliberate, documented decision; cite the ADR or
  comment that documents it.

Remove or downgrade anything that cannot be supported by evidence. Deduplicate
findings reported by multiple reviewers.

## Phase 6 — Generate Reports

Write the final artifacts under `docs/quality-audit/` using the skeletons in
`references/report-templates.md`:

- `README.md` — index of the audit, how to re-run it, summary of verdicts.
- `AUDIT_PLAN.md` — the full plan: audits generated, executed, skipped (with
  reasons), reviewer per audit, tests executed with real results, scope
  exclusions.
- `QUALITY_AUDIT.md` — all findings in the Phase 5 schema, grouped by severity
  and category, with the classification labels.
- `QUALITY_CHECKLIST.md` — project-specific checklist derived from the actual
  business rules and boundaries found, for future re-audits.
- `REMEDIATION_PLAN.md` — ordered remediation steps per finding: what, where,
  suggested approach, verification method, effort estimate. No fixes applied.
- `prompts/` — the generated audit prompts from Phase 3.

Then, **remediation-ticket conversion**: publish tickets for actionable
findings to the configured tracker per `references/workflow-integration.md` —
Critical and High confirmed defects (and concrete Missing-verification items)
by default; ask the user before bulk-creating tickets for lower severities.
Follow the tracker's own conventions (`docs/agents/issue-tracker.md` when
present): `ready-for-agent` status, category label, blocking edges, and a
back-reference to the finding ID. Publishing remediation tickets is the only
write outside `docs/quality-audit/`, and it never closes or modifies existing
tickets. Record every published ticket in `REMEDIATION_PLAN.md` and
`AUDIT_PLAN.md`.

Keep reports internally consistent: every finding in `QUALITY_AUDIT.md` must
have a remediation entry and, if it came from a generated audit, a traceable
prompt file.

## Phase 7 — Final Summary

Return a concise summary to the user:

- **Overall quality assessment** — one paragraph, evidence-based, with the
  strongest strengths and weaknesses.
- **Critical and High findings** — IDs, one-line descriptions, affected files.
- **Missing requirements** — gaps between documented intent and implementation.
- **Generated prompts** — list under `docs/quality-audit/prompts/`.
- **Audits executed vs skipped** — with reasons for skips.
- **Remediation tickets published** — IDs and paths (or "none").
- **Tests actually executed** — commands and real outcomes (or state clearly
  that no tests were run and why).
- **Recommended next action** — the single most valuable thing to do next.
