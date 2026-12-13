---
name: implement
description: >-
  Stage 7 of the lifecycle: implement a ticket or a whole spec end to end. Reads
  the ticket/spec from the tracker, builds it test-first at pre-agreed seams,
  runs real checks, commits, and hands the diff to code-review. Use when the
  user invokes /implement with a ticket reference, a spec, or an approved plan.
disable-model-invocation: true
metadata:
  opencode/autoinvoke: false
---

# Implement (Lifecycle Stage 7)

Implement the work described by the user in a ticket or a spec. One skill covers
both modes:

- **Ticket mode** (default) — the user passes a ticket reference; implement that
  one ticket on the current branch.
- **Spec mode** — the user passes a spec; implement the whole task graph on an
  integration branch, ticket by ticket, working the frontier.

Read `docs/agents/issue-tracker.md` for where tickets and specs live. If the
reference is ambiguous, ask.

## Before writing code

- Confirm the ticket's acceptance criteria are present. If not, stop and point
  back to `/to-tickets`.
- Confirm the quality gate for this work ran (`/quality-audit spec` and, for
  post-implementation, `/code-review`). If a gate is missing, say so and let the
  user decide — never silently skip it.
- Discover the seams the spec's Testing Decisions named, and confirm them before
  the first test.

## Process — ticket mode

1. State the ticket title before starting.
2. Build it test-first: load the `tdd` skill and work red → green at the
   pre-agreed seams, one vertical slice at a time.
3. Run typechecking regularly, single test files regularly, and the full test
   suite once at the end. Record the real command, exit status, and summary.
4. Commit your work to the current branch with a message that cites the ticket.
5. Load the `code-review` skill on the diff and commit any fixes on top.
6. Flip the ticket's `Status:` to `done` only after the review fixes are in and
   the checks are green.

## Process — spec mode

1. Read the spec and its tickets to understand the task graph. The tickets are a
   graph, not a list: there is always a frontier of unblocked tickets.
2. Create an integration branch. If the tracker closes work through PRs, open a
   draft PR after the first merge.
3. For each frontier ticket, run ticket mode (a fresh implementer subagent per
   ticket in its own worktree is an optimization, not a requirement — a single
   context is fine when the agent has no subagents). Each implementer confirms
   its branch is based on the integration branch, builds with `tdd`, and merges
   the integration tip before reporting done.
4. Merge completed work into the integration branch.
5. When merging changes the frontier, start the newly unblocked tickets. Repeat
   until every ticket is done.
6. Run `code-review` on the integration branch and fix all raised issues in one
   pass.
7. If a draft PR exists, rewrite its body (keeping the closing references),
   attach the code-review reports, and mark it ready. Otherwise resolve each
   ticket the way the tracker closes work and report the branch.
8. Clean up any worktrees you created.

## Evidence rules

- Never claim a check passed that you did not run. Cite the command and result.
- A `Status: done` line is a claim; the green suite plus the review is the
  evidence. Do not flip status on a red or unrun check.
- Keep commits focused; do not mix unrelated fixes into a ticket's commit.

## Hand off

Ticket mode ends at stage 8 for that ticket: `code-review`, and when UI is
touched, `ui-review` and `accessibility-review`. Spec mode ends with the stage-8
pass over the integration branch, then `/release-docs` (stage 9). Status check:
`/lifecycle`.
