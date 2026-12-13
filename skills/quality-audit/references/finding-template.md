# Phase 5 — Finding Format, Severity, and Evidence Rules

## Finding schema (exact)

Every finding, whether produced by a reviewer or by you, must contain all of:

| Field | Rule |
| ----- | ---- |
| `id` | Stable ID prefixed by area, e.g. `SEC-03`, `CONC-01`. Sequential within the audit run. |
| `severity` | Critical, High, Medium, or Low. Calibrate against the severity criteria in the audit prompt. |
| `category` | e.g. Security, Data integrity, Concurrency, Correctness, Reliability, Performance, Testing, Architecture, Requirements gap, Documentation drift. |
| `description` | Self-contained paragraph; a reader with no context must understand the issue. |
| `files` | Affected files with line references (`path:line`, ranges allowed: `path:10-42`). Must be real — verify before publishing. |
| `evidence` | Code excerpt, executed command with output, or code trace. This is the load-bearing field. |
| `reproduction` | Concrete scenario, or `not reproduced` for potential risks. |
| `expected` | Behavior required by the requirements/invariants. |
| `actual` | What the code does today. |
| `remediation` | Recommended fix, description only — never apply it. |
| `verification` | How to confirm the remediation later (specific test, check, or review step). |
| `remediation_ticket` | Optional. Path or tracker reference of the remediation ticket published for this finding (set during ticket conversion). |

## Classification (exactly one per finding)

- **Confirmed defect** — you (or a reviewer) directly verified it: traced the
  code end-to-end, or reproduced it with a safe command.
- **Potential risk** — evidence exists and the concern is plausible, but it
  was not reproduced. State the missing step in `reproduction`.
- **Missing verification** — the finding *is* the absence of a check: no test,
  no coverage, no CI gate covering the behavior. Name exactly what check is
  absent and what it should assert.
- **Accepted trade-off** — a deliberate decision. Only use when something
  documents it (ADR, code comment, instruction file); cite it. Otherwise the
  finding keeps its real classification.

## Evidence rules

1. **No invented findings.** If a reviewer's evidence doesn't hold up when
   you cross-check the cited lines, reject or downgrade the finding and note
   why.
2. **No claimed-but-unrun tests.** Never write "tests pass" without the
   command and exit status you personally observed. If tests weren't run,
   say "tests not executed" and why (unsafe, no suite, too slow, environment
   unavailable).
3. **Cross-check Critical and High findings yourself** against the code
   before publishing them.
4. **Deduplicate.** Merge findings from multiple reviewers that describe the
   same root cause; keep the strongest evidence and note co-discovery.
5. **Redact secrets.** Evidence must never contain credentials, tokens, or
   keys — replace with `<redacted: env var name>`.
6. **Bad day test:** if you remove the evidence field, the finding must
   become unverifiable. If it still reads fine without evidence, it is an
   opinion, not a finding — delete or demote it.

## Ticket conversion eligibility

A finding is eligible for remediation-ticket conversion when it is a
**Confirmed defect**, or a **Missing verification** item with a concrete
check to add, at Critical or High severity (the default conversion set;
lower severities only on user request). One ticket per finding, or one per
shared root cause. The ticket's acceptance criteria come from the finding's
`verification` field, its status is the repo's `ready-for-agent` label
string, and its category label is `bug` for defects, `enhancement` for added
checks. Full rules: `workflow-integration.md`.

## Severity calibration (default; audit prompts may refine)

- **Critical** — exploitable now: cross-tenant exposure, privilege
  escalation, data corruption/loss, or broken invariant on money/safety.
- **High** — real defect or unguarded boundary on a critical business rule;
  likely incorrect under realistic conditions.
- **Medium** — reliability/concurrency gaps, missing verification of
  important behavior, meaningful correctness risk in edge cases.
- **Low** — maintainability, consistency, documentation drift, minor hardening.

Severity may be raised by exploitability and blast radius, lowered by
mitigations that are actually present in code (verified, not assumed).
