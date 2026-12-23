---
name: release-docs
description: >-
  Stage 9 of the software development lifecycle: final release review,
  changelog, release notes, documentation updates, and delivery preparation for
  what actually shipped. Use when the user invokes /release-docs, or asks to
  prepare a release, write a changelog, or document a delivery.
---

# Release Docs (Lifecycle Stage 9)

Prepare the release of what **actually shipped** — verified by git history, the
tracker, and checks that really ran, never by claims. This skill writes
documentation and delivery artifacts; it never touches application code.

## Context first

- What shipped: `git log` since the last release tag (discover the tagging
  convention from existing tags), merged PRs, and the tracker's tickets with
  `done`/closed status for the period.
- Verification status: the quality-audit artifacts (`docs/quality-audit/` —
  README verdict, findings, remediation tickets' real status in the tracker), any
  code-review reports. If the final verification (`/quality-audit final`) has not
  run, recommend it and **wait** — a release doc must not certify checks that did
  not happen.
- Documentation conventions: where docs live, changelog format if `CHANGELOG.md`
  exists (adopt it; propose [Keep a Changelog] format only if none exists),
  version scheme from existing tags.
- `GLOSSARY.md` and ADRs for wording; `docs/agents/*` for tracker rules.

## Process

### 1. Verify what shipped

List user-visible changes from commits + tickets. Each entry traces to a ticket
and/or commit — invented features are the cardinal sin here. Distinguish:
features, fixes, known issues (open tickets/accepted findings worth telling users
about), internal changes (briefly, for the changelog's "Internal" section only if
the repo's format has one).

### 2. Run-or-cite the final review

State plainly which verification produced the release evidence:

- `/quality-audit final` verdict (date + verdict line) — or "not run".
- `/code-review` outcome on the release diff — or "not run".
- The test suite: command, exit status, real output summary — or "not executed,
  because …".

Anything Critical/High still open from the audit → list under "Known issues" with
their remediation ticket refs. Never mark them resolved without code evidence.

### 3. Changelog

Update `CHANGELOG.md` (or the repo's existing changelog location) under a new
version heading. Version bump is a **proposal** — semver posture inferred from the
change list (breaking → major, features → minor, fixes → patch) unless the repo's
convention decides otherwise; the user confirms the number.

### 4. Release notes

Write release notes (location per repo conventions; propose `docs/releases/` if
none exists) covering: what's new per feature (user-perspective, glossary
wording), fixes, migration/upgrade steps (schema migrations shipped this cycle —
pull them from the migration files + architecture docs), known issues, and the
verification summary from step 2.

### 5. Documentation pass

Check the docs the change made stale: README, feature docs, `GLOSSARY.md` terms
the feature introduced (new terms go through the domain process, not silently
added here), ADRs referenced by shipped decisions. List *what needs updating* and
update only docs — code stays untouched.

### 6. Delivery prep

- PR body: hand to the `pr` skill (it owns body shaping — don't duplicate its
  format).
- Tag/branch naming: follow the repo's existing convention.
- Optional hand-off: a short retrospective note on what the cycle taught, if the
  team keeps them.

## Release checklist (end to end)

Run/verify every item for the release version `<v>` before calling the release
done. Apply writes only with the user's explicit go-ahead; show the checklist
with each item marked done, skipped-with-reason, or pending owner decision.

1. **Version sync** — `package.json` version, `package-lock.json` root version,
   `APP_VERSION` and `MANUAL_VERSION` (for example `lib/version.ts`), health
   endpoint/sidebar display, and any repo version manifest all equal `<v>`.
   `MANUAL_VERSION` follows `APP_VERSION` where the repo couples them.
2. **Manual PDF** — regenerate/update the user manual for `<v>` (screenshots and
   version strings if UI changed), write the PDF to `public/manual/` and
   `docs/manual/` using the repo's existing filename convention (for example
   `adyasta-kpi-manual-v<v>.pdf`), and verify sidebar/guide download links point
   at it. If no manual exists in this repo, state that and skip.
3. **CHANGELOG** — `CHANGELOG.md` has `## [<v>] — <date>` covering what actually
   shipped (Added/Changed/Fixed + migration notes).
4. **Release notes** — `docs/releases/v<v>.md` exists with user-facing features,
   fixes, migration/upgrade steps, known issues, and a **Verification** section
   citing real commands + exit statuses (or "not run, because …"). Never invent
   features; trace each entry to commits/tickets.
5. **Git tag / release** — create/push the version tag following the repo's
   convention (`git tag v<v>` / `git push origin v<v>`).
6. **GitHub Release** — publish a GitHub Release for `v<v>` using the release
   notes file as the body (`gh release create v<v> --title "…" --notes-file
   docs/releases/v<v>.md`, or update via `gh release edit`). Verify with
   `gh release view v<v> --json tagName,body,publishedAt` that the tag exists
   and the body is non-empty.
7. **Tracker sync** — update canonical `issues-map.json` slug → issue-number
   entries, mark shipped tickets `Status: done` (plain frontmatter), add/close
   GitHub issues with the `done` label, refresh the "Published" note in
   `docs/agents/issue-tracker.md`, and ensure all `.scratch/<feature>/` artifacts
   are tracked in git (`git ls-files .scratch/<feature>` non-empty).
8. **Quality-gate record** — `docs/quality-audit/v<v>.md` (or current-release
   gate record) exists and states what ran, what was compressed, the risk, and
   the owner's decision. Missing gate evidence is a release blocker; run or
   recommend `/quality-audit final` and wait instead of certifying.
9. **Release check script** — recommend a repo-level check (template:
   `setup-lifecycle/references/release-check.mjs`, copy to
   `scripts/release-check.mjs` on request) and run `node scripts/release-check.mjs`
   (add `--remote` to verify the GitHub Release when `gh` is authenticated). It
   must fail on version/manual/CHANGELOG/release-notes/gate/tag mismatches.
10. **Post-deploy verification** — run and record exact commands/results, for
    example:
    - `curl -fsS https://<host>/api/health` → JSON shows version `<v>` (if the
      repo has a health endpoint);
    - `curl -fsSI https://<host>/manual/adyasta-kpi-manual-v<v>.pdf` → 200 and
      `application/pdf` (adjust path to the repo's convention);
    - `gh release view v<v> --json tagName,body,publishedAt`;
    - `git status --short` clean and `git tag --list v<v>` present.
    If the deployment has not happened yet, mark these items pending rather than
    claiming them.

## Allowed writes

`CHANGELOG.md`, release notes, existing docs, and tracker comments where
conventions allow. Everything else — code, config, CI — is read-only, and version
bumps/manual regeneration/merges/tags/GitHub Releases happen only with the
user's explicit go-ahead.

## Boundaries

- Never claim a check passed that did not run; cite or confess.
- Don't duplicate the `pr` skill, the audit's reports, or the spec — point at them.
- Open quality findings do not block the doc write, but they must appear honestly
  in "Known issues" — the user decides whether to ship.
