---
name: pr
description: >-
  Write a pull-request body that makes review fast: a short summary, a diagram or
  diff sketch when shape matters, real before/after evidence, and an honest risk
  assessment. Use when the user asks for a PR body, or at release time.
disable-model-invocation: true
metadata:
  opencode/autoinvoke: false
---

# PR Body

Write the PR body from what actually changed. Skip preambles and keep prose
brief. Use the project's domain vocabulary from `GLOSSARY.md`.

## Template

```markdown
## Summary

<one paragraph, or a diagram / diff sketch / tree when shape is the point>

## Changes

- <user-visible change, one line each, traced to a ticket or commit>

## Evidence

- **Before:** <screenshot / output / failing test run>
  **After:** <screenshot / output / passing test run>

## Verification

- <command> — <pass/fail, exit status, summary>

## Merge danger

**Door:** <one-way or two-way>
<why: what makes it cheap or expensive to roll back>

**Blast radius:** <one word: auth, billing, layout, …>
<optional: who is affected and how>

## Rollback

<how to reverse it if it goes wrong>
```

## Section guidance

### Summary

Pick the smallest view that makes the key point clear. Match the shape to the
change:

- **Logic** → pseudocode.
- **Control flow** → a call tree.
- **UI** → a component tree with the state and boundaries that matter.
- **File layout / refactor** → a shallow file tree.
- **Interaction / data flow** → a mermaid sequence or flow diagram.
- **A focused change** → a `diff` sketch of just the changed shape.

Show the whole block only when most of it is new, when omitted context would hide
ownership or order, or when the reviewer needs a copyable target shape. Use only
the views that answer the reviewer's question; do not overwhelm.

### Changes

One line per user-visible change, each traceable to a ticket and/or commit.
Never invent a feature that did not ship. Internal changes go in a short
"Internal" note only if useful.

### Evidence

Concrete proof the change works, before and after. Screenshots are best for visual
changes; execution output (test run, console) is next; otherwise say what was not
verified and why. Never claim a check ran that did not.

### Merge danger

Say whether it is a one-way or two-way door. A two-way door is cheap to roll back;
a one-way door (destructive action, irreversible decision) is high risk. The blast
radius is the potential reach: layout shift, consumer breakage, mobile, data.

## Boundaries

- Do not fabricate evidence or verification.
- Do not duplicate the changelog or release notes — link to them.
- Do not merge, tag, or push: shape the body; the user decides.
