#!/usr/bin/env node
// Local release consistency check template for feri-lifecycle. Copy to
// `scripts/release-check.mjs` on request or run directly with:
//   node release-check.mjs [repoRoot] [--remote] [--pre-tag]
// Fails when version constants, lockfile, CHANGELOG, release notes, manual PDFs,
// quality-gate record, or git tag disagree. `--remote` also checks the GitHub
// Release with `gh` (requires auth). `--pre-tag` allows a missing local tag.

import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const root = path.resolve(args.find((a) => !a.startsWith("--")) || process.cwd());
const errors = [];
const passes = [];
const notes = [];
const abs = (p) => path.join(root, p);
const exists = (p) => fs.existsSync(abs(p));
const read = (p) => fs.readFileSync(abs(p), "utf8");
const fail = (msg) => errors.push(msg);
const pass = (msg) => passes.push(msg);

let version = null;
if (!exists("package.json")) {
  fail("package.json: missing");
} else {
  try {
    version = JSON.parse(read("package.json")).version;
    if (!version) fail("package.json: missing version");
    else pass(`package.json version ${version}`);
  } catch (e) {
    fail(`package.json: invalid JSON (${e.message})`);
  }
}

if (!version) {
  console.error("release-check: cannot determine package.json version");
  process.exit(1);
}

if (exists("package-lock.json")) {
  try {
    const lock = JSON.parse(read("package-lock.json"));
    const lockVersion = lock.packages?.[""]?.version ?? lock.version;
    if (lockVersion !== version) fail(`package-lock.json: version ${lockVersion ?? "missing"} != ${version}`);
    else pass(`package-lock.json version ${version}`);
  } catch (e) {
    fail(`package-lock.json: invalid JSON (${e.message})`);
  }
}

if (exists("lib/version.ts")) {
  const text = read("lib/version.ts");
  const app = text.match(/APP_VERSION\s*=\s*["']([^"']+)["']/)?.[1];
  const manualMatch = text.match(/MANUAL_VERSION\s*=\s*(?:APP_VERSION|["']([^"']+)["'])/);
  const manual = manualMatch ? (manualMatch[1] ?? app) : undefined;
  if (!app) fail("lib/version.ts: APP_VERSION not found");
  else if (app !== version) fail(`lib/version.ts: APP_VERSION ${app} != ${version}`);
  else pass(`lib/version.ts APP_VERSION ${version}`);
  if (!manual) notes.push("lib/version.ts: MANUAL_VERSION not found (skipped)");
  else if (manual !== version) fail(`lib/version.ts: MANUAL_VERSION ${manual} != ${version}`);
  else pass(`lib/version.ts MANUAL_VERSION ${manual === app && /MANUAL_VERSION\s*=\s*APP_VERSION/.test(text) ? "= APP_VERSION " : ""}(${version})`);
}

if (!exists("CHANGELOG.md")) {
  fail("CHANGELOG.md: missing");
} else {
  const text = read("CHANGELOG.md");
  const esc = version.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`^##\\s*\\[?v?${esc}\\]?(?:\\s|$)`, "m");
  if (!re.test(text)) fail(`CHANGELOG.md: no "## [${version}]" section`);
  else pass(`CHANGELOG.md has [${version}]`);
}

const notesFile = `docs/releases/v${version}.md`;
if (!exists(notesFile)) fail(`${notesFile}: missing release notes`);
else if (read(notesFile).trim().length === 0) fail(`${notesFile}: empty release notes`);
else pass(`${notesFile} present`);

const manualDirs = ["public/manual", "docs/manual"].filter((d) => exists(d));
if (manualDirs.length === 0) {
  notes.push("no public/manual or docs/manual directory (manual PDF check skipped)");
} else {
  for (const dir of manualDirs) {
    const files = fs.readdirSync(abs(dir));
    const hit = files.find(
      (f) => f.toLowerCase().endsWith(".pdf") && f.includes(`v${version}`),
    );
    if (!hit) fail(`${dir}: no manual PDF for v${version}`);
    else pass(`${dir}/${hit} present`);
  }
}

const gateFile = `docs/quality-audit/v${version}.md`;
if (!exists(gateFile)) {
  fail(`${gateFile}: missing quality-gate record (stages 6/8 cannot be silently skipped)`);
} else {
  const text = read(gateFile);
  if (text.trim().length === 0) fail(`${gateFile}: empty quality-gate record`);
  else pass(`${gateFile} present`);
}

function git(args) {
  return spawnSync("git", args, {
    cwd: root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
}

const inGit = git(["rev-parse", "--is-inside-work-tree"]).status === 0;
if (!inGit) {
  notes.push("not a git repository (tag check skipped)");
} else if (flags.has("--pre-tag")) {
  notes.push("--pre-tag: local tag/GitHub Release checks skipped");
} else {
  const tag = `v${version}`;
  const tagResult = git(["tag", "--list", tag]);
  if (tagResult.status !== 0 || tagResult.stdout.trim() !== tag) {
    fail(`git tag: ${tag} missing locally`);
  } else {
    pass(`git tag ${tag} present locally`);
  }
}

if (flags.has("--remote") && !flags.has("--pre-tag")) {
  const tag = `v${version}`;
  const r = spawnSync(
    "gh",
    ["release", "view", tag, "--json", "tagName,body,publishedAt"],
    { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
  );
  if (r.status !== 0) {
    fail(`GitHub Release ${tag}: not found or gh unavailable (${(r.stderr || "").trim().split(/\r?\n/)[0] || "error"})`);
  } else {
    try {
      const data = JSON.parse(r.stdout);
      if (!data.body || data.body.trim() === "") fail(`GitHub Release ${tag}: empty body`);
      else pass(`GitHub Release ${tag} present`);
    } catch {
      fail(`GitHub Release ${tag}: unreadable response`);
    }
  }
}

console.log(`Release check — ${root} (v${version})`);
for (const p of passes) console.log(`  ok    ${p}`);
for (const n of notes) console.log(`  note  ${n}`);
for (const e of errors) console.log(`  FAIL  ${e}`);
console.log(errors.length === 0 ? "PASS: release artifacts consistent." : `FAIL: ${errors.length} release mismatch(es).`);
process.exit(errors.length === 0 ? 0 : 1);
