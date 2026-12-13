# Phase 6 — Report Templates

All artifacts go under `docs/quality-audit/`. If a previous audit exists,
update in place (refresh sections, bump the audit date, keep history where
useful) rather than rewriting blindly. Follow project terminology from its
instruction files.

## README.md

```markdown
# Quality Audit

| | |
| --- | --- |
| Last audit | <date> |
| Checkpoint | <spec / ticket / full / final> |
| Scope | <one line; note any narrowed scope> |
| Verdict | <one-line overall assessment> |

## Contents
- [AUDIT_PLAN.md](AUDIT_PLAN.md) — what was audited, how, and what was skipped
- [QUALITY_AUDIT.md](QUALITY_AUDIT.md) — findings with evidence
- [QUALITY_CHECKLIST.md](QUALITY_CHECKLIST.md) — project-specific re-audit checklist
- [REMEDIATION_PLAN.md](REMEDIATION_PLAN.md) — ordered fix plan (no fixes applied)
- [prompts/](prompts/) — generated audit prompts, one per audit area

## Verdict summary
<2–4 sentences: overall quality, biggest strength, biggest risk>

## Top priorities
1. <Finding ID + one-liner>
2. ...

## Re-running this audit
Invoke the quality-audit skill (`/quality-audit`). Update AUDIT_PLAN.md each
run; keep prompts current with the code.
```

## AUDIT_PLAN.md

```markdown
# Audit Plan

Generated from repository discovery on <date>. Checkpoint: <spec / ticket /
full / final>. Scope hint: <hint or "none">.

## Sources of truth consumed

- Spec: <path or tracker ref>
- Tickets: <path / ref, count>
- Domain docs: <GLOSSARY.md, ADRs — one line each on relevance>
- Standards: <files or "none documented">
- Prior artifacts: <previous audit / code-review reports consumed, or "none">

## Discovery summary
- Stack: <language/framework/versions>
- Key modules: <paths>
- Requirements sources: <paths>
- Data layer: <summary>
- Auth model: <summary>
- Test suite: <framework, count, location, coverage reality>

## Planned audits

| Area | Prompt | Reviewer role | Status | Notes |
| ---- | ------ | ------------- | ------ | ----- |
| <area> | prompts/<area>-audit.md | <role> | Executed / Skipped / Failed | <reason for skip; or parallel group> |

## Skipped areas (with reasons)
- <area>: <why irrelevant or deferred, citing discovery evidence>

## Tests executed during the audit

| Command | Exit status | Outcome | Notes |
| ------- | ----------- | ------- | ----- |
| <exact command> | <code> | <pass/fail/partial> | <only what was really observed> |

## Remediation tickets published

| Finding | Ticket | Status | Severity | Classification |
| ------- | ------ | ------ | -------- | -------------- |
| <ID> | <.scratch/<feature>/issues/NN-<slug>.md or tracker ref> | ready-for-agent | <sev> | <classification> |

## Tests NOT executed
- <suite>: <reason (unsafe, unavailable, too slow, no environment)>
```

## QUALITY_AUDIT.md

```markdown
# Quality Audit Findings

Audit date: <date>. Scope: <...>. Reviewers: <count>.

## Summary counts

| Severity | Confirmed defect | Potential risk | Missing verification | Accepted trade-off | Total |
| -------- | ---------------- | -------------- | -------------------- | ------------------ | ----- |
| Critical | | | | | |
| High | | | | | |
| Medium | | | | | |
| Low | | | | | |

## Critical
### <ID>: <title>
- **Classification:** <...>
- **Category:** <...>
- **Files:** path:line
- **Description:** ...
- **Evidence:** ...
- **Reproduction:** ...
- **Expected:** ...
- **Actual:** ...
- **Remediation:** <description only>
- **Verification:** ...
- **Source:** prompts/<area>-audit.md

## High
(same schema)

## Medium
(same schema)

## Low
(same schema, may use a compact table)
```

## QUALITY_CHECKLIST.md

Derived from this project's real business rules and boundaries — not a
generic list. For each item: the rule, where it is implemented, how it is
verified (test path / CI gate / manual), and status.

```markdown
# Quality Checklist — <Project>

Re-audit each release. Each item maps to a real rule found in the code.

| # | Rule / invariant | Implementation | Verification | Status |
| - | ---------------- | -------------- | ------------ | ------ |
| 1 | <business rule> | path:line | test path / CI gate / manual | OK / Gap / Unverified |
```

## REMEDIATION_PLAN.md

```markdown
# Remediation Plan

Ordered by risk-adjusted value: Critical first, then High, then cheapest
Medium wins. No fixes are applied by the audit.

## Phase 1 — Immediate (before next release)
| Order | Finding | Action | Files | Suggested approach | Verification | Effort |
| ----- | ------- | ------ | ----- | ------------------ | ------------ | ------ |
| 1 | <ID> | <one-liner> | <paths> | <approach> | <from finding> | <S/M/L> |

## Phase 2 — Next iteration
(same table)

## Phase 3 — Hardening backlog
(same table; include Missing-verification items as "add test/check" entries)

## Explicitly accepted
| Finding | Decision | Documented in | Revisit when |
| ------- | -------- | ------------- | ------------ |
```
