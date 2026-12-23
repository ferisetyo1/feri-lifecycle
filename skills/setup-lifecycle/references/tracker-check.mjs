#!/usr/bin/env node
// Read-only tracker validation template for the feri-lifecycle local `.scratch`
// + GitHub Issues tracker. Copy to `scripts/tracker-check.mjs` on request, or run
// from this skill with `node tracker-check.mjs [repoRoot]`.
// Exit 0 = tracker artifacts consistent; exit 1 = findings to fix before trusting
// the frontier.

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = path.resolve(process.argv[2] || process.cwd());
const findings = [];
const add = (file, msg) => findings.push(`${file}: ${msg}`);
const rel = (p) => path.relative(root, p).split(path.sep).join("/");
const exists = (p) => fs.existsSync(p);

function git(args) {
  try {
    return execFileSync("git", args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return null;
  }
}

function read(p) {
  return fs.readFileSync(p, "utf8");
}

function listFiles(dir) {
  if (!exists(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full));
    else out.push(full);
  }
  return out.sort();
}

const trackerDoc = path.join(root, "docs/agents/issue-tracker.md");
const triageDoc = path.join(root, "docs/agents/triage-labels.md");
const allowedStatuses = new Set([
  "needs-triage",
  "needs-info",
  "ready-for-agent",
  "ready-for-human",
  "wontfix",
  "done",
]);
const knownAreas = new Set();

if (exists(triageDoc)) {
  const text = read(triageDoc);
  for (const m of text.matchAll(/`([a-z0-9-]+)`/g)) {
    if (!["area", "spec", "ticket"].includes(m[1])) allowedStatuses.add(m[1]);
  }
  for (const m of text.matchAll(/`(area:[a-z0-9-]+)`/g)) knownAreas.add(m[1]);
  for (const m of text.matchAll(/\b(area:[a-z0-9-]+)\b/g)) knownAreas.add(m[1]);
}

const remotes = (git(["remote"]) || "").split(/\r?\n/).filter(Boolean);
const isGit = git(["rev-parse", "--is-inside-work-tree"]) === "true";

if (!exists(trackerDoc)) {
  add("docs/agents/issue-tracker.md", "missing tracker conventions (run /setup-lifecycle)");
} else {
  const doc = read(trackerDoc);
  if (remotes.length > 0 && /\b(no|without)\s+(a\s+)?(git\s+|github\s+)?remote\b/i.test(doc)) {
    add(
      "docs/agents/issue-tracker.md",
      `stale: claims no remote while git remotes exist (${remotes.join(", ")})`,
    );
  }
}

const scratchDir = path.join(root, ".scratch");
const featureDirs = exists(scratchDir)
  ? fs
      .readdirSync(scratchDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => path.join(scratchDir, d.name))
      .sort()
  : [];

if (featureDirs.length === 0) {
  console.log(`Tracker check — ${root}`);
  console.log("No .scratch/<feature>/ directories found.");
}

const globalIssueNumbers = new Map();
let pendingBlockers = [];
const untrackedFeatures = [];

for (const featureDir of featureDirs) {
  const featureName = path.basename(featureDir);
  const featureRel = rel(featureDir);
  const files = listFiles(featureDir);

  if (isGit) {
    const tracked = git(["ls-files", "--", featureRel]) || "";
    if (tracked === "") {
      untrackedFeatures.push(featureRel);
      add(featureRel, "feature directory is untracked in git (published artifacts must be committed)");
    } else {
      const untracked = (git(["ls-files", "--others", "--exclude-standard", "--", featureRel]) || "")
        .split(/\r?\n/)
        .filter(Boolean);
      for (const f of untracked) add(f, `untracked file in published feature directory (${featureRel})`);
    }
  }

  const issuesDir = path.join(featureDir, "issues");
  const ticketFiles = exists(issuesDir)
    ? fs
        .readdirSync(issuesDir)
        .filter((f) => f.endsWith(".md"))
        .sort()
    : [];
  const ticketStems = [];
  const slugs = new Map();
  const numbers = new Map();

  for (const file of ticketFiles) {
    const full = path.join(issuesDir, file);
    const fileRel = rel(full);
    const stem = file.slice(0, -3);
    ticketStems.push(stem);
    const m = stem.match(/^(\d{2,})-([a-z0-9][a-z0-9.-]*)$/);
    if (!m) {
      add(fileRel, "filename must be NN-<slug>.md (lowercase kebab-case)");
    } else {
      const [, num, slug] = m;
      if (numbers.has(num)) add(fileRel, `duplicate ticket number ${num}`);
      numbers.set(num, slug);
      if (slugs.has(slug)) add(fileRel, `duplicate ticket slug ${slug}`);
      slugs.set(slug, num);
    }

    const lines = read(full).split(/\r?\n/);
    const meta = {};
    for (const line of lines.slice(0, 40)) {
      const plain = line.match(/^(Status|Area|Blocked by):\s*(.*)$/);
      if (plain) {
        meta[plain[1]] = (meta[plain[1]] || []).concat([{ value: plain[2].trim(), plain: true }]);
        continue;
      }
      const bold = line.match(/^\*\*(Status|Area|Blocked by|Depends on):\*\*\s*(.*)$/);
      if (bold) {
        const key = bold[1] === "Depends on" ? "Blocked by" : bold[1];
        meta[key] = (meta[key] || []).concat([{ value: bold[2].trim(), plain: false, raw: bold[1] }]);
      }
    }

    for (const key of ["Status", "Area", "Blocked by"]) {
      const entries = meta[key] || [];
      if (entries.length === 0) {
        add(fileRel, `missing plain "${key}:" metadata line`);
      } else if (entries.length > 1) {
        add(fileRel, `duplicate "${key}:" metadata lines`);
      } else if (!entries[0].plain) {
        add(fileRel, `"${key}" must be plain "${key}: value", not bold${entries[0].raw === "Depends on" ? " or Depends on" : ""}`);
      }
    }

    if (meta.Status?.[0]) {
      const v = meta.Status[0].value;
      if (!allowedStatuses.has(v)) {
        add(fileRel, `invalid Status "${v}" (allowed: ${[...allowedStatuses].join(", ")})`);
      }
    }

    if (meta.Area?.[0]) {
      const v = meta.Area[0].value;
      if (!/^area:[a-z0-9-]+$/.test(v)) {
        add(fileRel, `invalid Area "${v}" (expected area:<slug>)`);
      } else if (knownAreas.size > 0 && !knownAreas.has(v)) {
        add(fileRel, `unknown Area "${v}" (declared areas in triage-labels.md: ${[...knownAreas].join(", ")})`);
      }
    }

    if (meta["Blocked by"]?.[0]) {
      const raw = meta["Blocked by"][0].value;
      if (/^none$/i.test(raw)) {
        // ok
      } else if (raw === "" || /[()]/.test(raw) || /;/.test(raw)) {
        add(fileRel, `non-canonical Blocked by "${raw}" (use "none" or comma-separated filename/map slug refs)`);
      } else {
        for (const ref of raw.split(",").map((s) => s.trim())) {
          if (!ref) {
            add(fileRel, `empty blocker ref in "${raw}"`);
          } else if (/^\d+$/.test(ref)) {
            add(fileRel, `non-canonical blocker "${ref}" (use ticket filename stem or map slug, not bare number)`);
          } else {
            // resolved after all ticket files in this feature are known
            meta._blockers = (meta._blockers || []).concat([
              { ref, fileRel },
            ]);
          }
        }
      }
    }
    meta._allBlockers = meta._blockers || [];
    meta._fileRel = fileRel;
    pendingBlockers.push({ featureName, slugs, ticketStems, meta });
  }

  // Resolve blocker refs once this feature's tickets are indexed
  const validRefs = new Set();
  for (const stem of ticketStems) {
    validRefs.add(stem);
    validRefs.add(`${stem}.md`);
    const slug = stem.replace(/^\d{2,}-/, "");
    validRefs.add(slug);
  }
  for (const entry of pendingBlockers.filter((p) => p.featureName === featureName)) {
    for (const b of entry.meta._allBlockers || []) {
      if (!validRefs.has(b.ref)) {
        add(
          b.fileRel,
          `unresolved blocker "${b.ref}" (use ticket filename/stem or map slug in this feature)`,
        );
      }
    }
  }
  pendingBlockers = pendingBlockers.filter((p) => p.featureName !== featureName);

  // issues-map.json
  const mapPath = path.join(featureDir, "issues-map.json");
  const mapRel = rel(mapPath);
  if (!exists(mapPath)) {
    if (ticketFiles.length > 0) add(mapRel, "missing issues-map.json (required once tickets exist/published)");
  } else {
    let map;
    try {
      map = JSON.parse(read(mapPath));
    } catch (e) {
      add(mapRel, `invalid JSON: ${e.message}`);
    }
    if (map && (typeof map !== "object" || Array.isArray(map))) {
      add(mapRel, "must be a JSON object mapping canonical slug -> issue number");
      map = null;
    }
    if (map) {
      const expectedSlugs = new Set([...slugs.keys()]);
      const aliasToSlug = new Map();
      for (const [key, value] of Object.entries(map)) {
        let effectiveKey = key;
        if (/^\d{2,}-/.test(key)) {
          const normalized = key.replace(/^\d{2,}-/, "");
          add(mapRel, `non-canonical key "${key}" (drop NN- prefix; use slug "${normalized}")`);
          if (expectedSlugs.has(normalized)) {
            effectiveKey = normalized;
            aliasToSlug.set(key, normalized);
          }
        }
        if (!/^[a-z0-9][a-z0-9.-]*$/.test(key)) {
          add(mapRel, `invalid key "${key}" (canonical slug: lowercase, no spaces)`);
        }
        if (!expectedSlugs.has(effectiveKey)) {
          add(mapRel, `key "${key}" has no matching ticket file`);
        }
        if (!Number.isInteger(value) || value <= 0) {
          add(mapRel, `value for "${key}" must be a positive integer issue number`);
        } else {
          const prev = globalIssueNumbers.get(value);
          if (prev) add(mapRel, `issue #${value} is also mapped by ${prev}`);
          else globalIssueNumbers.set(value, `${mapRel}#${key}`);
        }
      }
      for (const slug of expectedSlugs) {
        if (!(slug in map) && ![...aliasToSlug.values()].includes(slug)) {
          add(mapRel, `missing entry for ticket slug "${slug}"`);
        }
      }
    }
  }
}

if (untrackedFeatures.length > 0 && exists(trackerDoc)) {
  const doc = read(trackerDoc);
  if (/Published \(\d{4}|every .*from all feature directories|all feature (directories|dirs).*(published|on GitHub)/i.test(doc)) {
    add(
      "docs/agents/issue-tracker.md",
      `stale: claims all feature directories are published, but ${untrackedFeatures.join(", ")} is/are untracked in git`,
    );
  }
}

function printSummary() {
  console.log(`Tracker check — ${root}`);
  if (findings.length === 0) {
    console.log(`PASS: ${featureDirs.length} feature dir(s) checked; tracker artifacts consistent.`);
    return 0;
  }
  console.log(`${findings.length} finding(s):`);
  for (const f of findings) console.log(`- ${f}`);
  return 1;
}

process.exit(printSummary());
