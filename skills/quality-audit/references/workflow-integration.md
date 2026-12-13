# Workflow Integration — Quality Audit × Engineering Skills

Quality Audit is a read-only quality layer over the project's build workflow
(the lifecycle skills: `brainstorming`, `to-spec`, `ux-design`, `architecture`,
`to-tickets`, `implement`, `tdd`, `code-review`). It never replaces them and
never duplicates them. This file is the contract for who owns what, how audits
plug in as checkpoints, and how findings become work the implementation flow can
pick up.

> If a skill named here is not installed in the current repo, degrade
> gracefully: do the audit's own work and note in `AUDIT_PLAN.md` that the
> workflow counterpart was unavailable. Never claim a workflow step ran when
> it didn't.

## Responsibilities

| Concern | Owner |
| ------- | ----- |
| Idea sharpening, prototypes | workflow (`brainstorming`, optional prototype pass) |
| Specifications | workflow (`to-spec`) — the requirements baseline |
| UI/UX design | workflow (`ux-design`) |
| System architecture, ADRs | workflow (`architecture`) |
| Ticket breakdown, blocking edges | workflow (`to-tickets`) |
| Implementation, TDD loops | workflow (`implement`, `tdd`) |
| Diff-level code review (Standards + Spec axes) | workflow (`code-review`) |
| Triage of raw incoming issues | workflow (`brainstorming` or the tracker) |
| Retrospectives, environment improvements | workflow (optional retrospective note) |
| Audit planning, dynamic audit prompt generation | **Quality Audit** |
| Security, auth/tenant-isolation, concurrency, data-integrity audits | **Quality Audit** |
| Test-quality and system-level requirement-compliance audits | **Quality Audit** |
| Evidence collection, findings, severity, classification | **Quality Audit** |
| Remediation tracking and ticket conversion | **Quality Audit** |
| Final quality verification (`final` checkpoint) | **Quality Audit** |

## Sources of truth (consume, never duplicate)

Before planning any audit, read and reuse:

- **Spec + tickets** from the configured tracker — read
  `docs/agents/issue-tracker.md` to find where (default local markdown:
  `.scratch/<feature>/spec.md` and `issues/NN-<slug>.md`). These fix the
  requirements baseline. The audit compares the implementation *against
  them*; it never invents requirements.
- **Agent docs** (`docs/agents/*`): tracker conventions, triage-label
  vocabulary (canonical roles mapped to actual label strings), domain-doc
  layout. The audit follows these when writing tickets or comments.
- **`GLOSSARY.md` and ADRs**: terminology for all findings and tickets;
  documented trade-offs become `Accepted trade-off` findings with the ADR
  cited.
- **`CODING_STANDARDS.md` / `CONTRIBUTING.md`** when present: what the
  Standards review axis already enforces — don't re-review it.
- **Prior artifacts**: an existing `docs/quality-audit/` (update in place),
  code-review reports (PR comments, integration-branch notes), and prior
  retrospective notes.

Cite these by pointer everywhere — in prompts, findings, and reports — so
there is one home per fact.

## Checkpoints

Four checkpoints align the audit with the build workflow's phase boundaries.
Every checkpoint runs Phase 1 discovery first (reusing the sources above),
then plans only the areas relevant to that checkpoint.

### 1. Before implementation — `/quality-audit spec`

**Input:** the draft spec and tickets, ADRs, glossary, architecture docs.
**Audits:** spec completeness and internal consistency; seams (does the spec
test at the highest viable seam, per the project's testing conventions?);
architecture fit against ADRs; missing requirements *the spec itself should
cover* (gaps between problem statement and solution, unhandled failure
modes); risks worth planning around before code exists.
**Output:** `prompts/spec-*.md` audits, findings (mostly
`Missing verification` / `Potential risk` — no code evidence exists yet), and
if the spec needs amendment, tickets labelled for spec work.
**No code findings.** Nothing is implemented yet; say so in the reports.

### 2. During implementation — `/quality-audit ticket <ref>`

**Input:** one ticket (path or tracker ref), its spec, its implementation and
tests.
**Audits:** each acceptance criterion verified with one piece of real
evidence (code trace or executed check); test quality at ticket level (do the
tests sit at the pre-agreed seams? any tautological or implementation-coupled
tests?); boundary touches worth flagging (auth, money, tenant scoping).
**Output:** per-ticket verification notes in the audit artifacts; failed
criteria → findings; a failing criterion may be appended to the ticket file
under `## Comments` per the tracker's conventions (with the triage
disclaimer if the repo's tracker doc requires one).
**Read-only:** the audit checks the work, it never finishes the work.

### 3. After implementation — `/quality-audit` (full)

**Input:** everything, plus any code-review reports from the build.
**Coordination:** fold verified code-review findings in, marked with their
source. Exclude the diff-level Standards/Spec axes from QA reviewer scopes —
`code-review` owns them. If no code-review ran, recommend it and don't
re-perform its axes.
**Companion reviewers:** the lifecycle's stage-8 skills `ui-review` and
`accessibility-review` produce findings in the same schema; fold theirs in
too when they ran, and when UI work is in scope, recommend them (or run
their areas as audit prompts) so visual and a11y verification isn't missed.
**Audits:** system-level requirement compliance (spec + every ticket's
acceptance criteria vs the whole implementation), security boundaries,
tenant isolation, payments/money paths, concurrency and reliability, data
integrity, test-quality across the suite, CI/CD gaps.
**Output:** the full report set under `docs/quality-audit/` plus remediation
tickets.

### 4. Before completion — `/quality-audit final`

**Input:** the previous audits' outputs, the tracker, the live code.
**Audits:** re-run the project checklist (`QUALITY_CHECKLIST.md`) item by
item with fresh evidence; execute the test suite for real and record real
results; verify earlier remediation tickets are actually resolved (read the
code — a `Status:` line or closed label is a claim, not evidence); confirm no
Critical/High findings remain unaddressed or un-triaged.
**Output:** an updated `README.md` verdict and a ship/don't-ship
recommendation with reasons.

## Remediation tickets

Findings become tickets, never fixes. Conversion rules:

- **Eligible by default:** Critical and High **Confirmed defects**, plus
  concrete **Missing-verification** items where the check to add is specific.
  Lower severities only on user request.
- **One ticket per finding**, or one per root cause when findings share it.
  Group related findings behind one ticket only with the shared root cause
  named.
- **Use the tracker's own conventions** — read `docs/agents/issue-tracker.md`.
  On the local-markdown tracker, one file per ticket under the feature's
  `issues/` dir, continuing the `NN-` numbering; on a native tracker, one
  issue per ticket with blocking links.
- **Shape:** a `what to build` statement from the finding's `remediation`
  field (behavior-oriented, no file paths or snippets per the tracker
  conventions), `Blocked by` edges when fix order matters, **status
  `ready-for-agent`** (use the repo's actual label string from
  `docs/agents/triage-labels.md`) with the **category label** (`bug` for
  defects, `enhancement` for missing-verification checks), and acceptance
  criteria taken from the finding's `verification` field.
- **Back-reference:** every ticket cites its finding ID
  (`QA-<area>-<NN>`); every converted finding records the ticket path in
  `REMEDIATION_PLAN.md` and `AUDIT_PLAN.md`.
- **Never** close or modify existing tickets beyond appending a comment
  where the tracker's conventions allow it; never apply the fix directly.

## Token economy

- Read each source once; cite by pointer afterwards.
- Hand reviewers pointers (paths, ticket refs), not pasted copies.
- Bound code scans to what the written record doesn't answer; skip generated
  directories always.
- Reuse prior audit artifacts: re-audit only what changed since the last run
  (diff-based scoping) and refresh stale sections.

## Example end-to-end workflow

A multi-tenant academic portal gains a UKT (tuition) payment feature:

1. **`/brainstorming`** sharpens the idea; decisions land in `GLOSSARY.md`/ADRs.
   A design question about invoice state goes through a quick prototype or the
   `/ux-design` stage.
2. **`/to-spec`** publishes `spec.md` to the tracker, `ready-for-agent`.
3. **`/quality-audit spec`** — pre-implementation checkpoint. Generates
   `prompts/spec-completeness-audit.md` and `prompts/spec-risks-audit.md`.
   Findings: the spec never states webhook idempotency (`Potential risk`,
   CONC-01) and no seam is agreed for gateway integration (`Missing
   verification`, SPEC-02). Two tickets published for spec amendment.
4. **`/to-tickets`** splits the amended spec into tracer-bullet tickets.
5. **`/implement`** builds ticket by ticket with `/tdd`; each ticket closes
   with `/code-review` on its diff.
6. Mid-build, **`/quality-audit ticket .scratch/<feature>/issues/02-*.md`**
   verifies the webhook ticket's criteria: signature verification confirmed
   by trace; idempotency criterion fails — CONC-01 now a `Confirmed defect`.
   A `bug`/`ready-for-agent` remediation ticket is published; the workflow's
   frontier picks it up like any ticket.
7. Build completes; `code-review` runs over the integration branch
   (Standards + Spec axes).
8. **`/quality-audit`** — full post-implementation checkpoint. Consumes the
   code-review report (no Standards/Spec re-review), runs
   `security-audit`, `tenant-isolation-audit`, `payment-webhook-audit`,
   `concurrency-audit`, `test-quality-audit`. Reports land in
   `docs/quality-audit/`; Critical/High findings become remediation tickets.
9. Fixes land through `/implement` on the published tickets.
10. **`/quality-audit final`** — re-runs the checklist with fresh evidence,
    executes the test suite for real, verifies ticket CONC-01's fix in code,
    updates the verdict. Then `/pr` shapes the body; an optional retrospective
    note feeds the next audit's planning.
