import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const kebab = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const errors = [];
const warnings = [];

const skillsDir = join(root, 'skills');
const dirs = readdirSync(skillsDir).filter((d) => existsSync(join(skillsDir, d, 'SKILL.md')));

const names = new Set();
for (const dir of dirs) {
  const file = join(skillsDir, dir, 'SKILL.md');
  const txt = readFileSync(file, 'utf8');
  const fm = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fm) {
    errors.push(`${dir}: missing YAML frontmatter`);
    continue;
  }
  const body = fm[1];
  const name = body.match(/^name:[ \t]*(.+)$/m)?.[1]?.trim().replace(/^["']|["']$/g, '');
  if (!name) errors.push(`${dir}: missing name`);
  if (!/^description:/m.test(body)) errors.push(`${dir}: missing description`);
  if (name && name !== dir) errors.push(`${dir}: name "${name}" != folder "${dir}" (id is folder-derived)`);
  if (name && !kebab.test(name)) errors.push(`${dir}: name "${name}" is not kebab-case`);
  if (body.length > 12000) warnings.push(`${dir}: frontmatter unusually large`);
  names.add(dir);
}

// commands must point at an existing skill
const cmdDir = join(root, 'commands');
if (existsSync(cmdDir)) {
  for (const f of readdirSync(cmdDir).filter((x) => x.endsWith('.md'))) {
    const txt = readFileSync(join(cmdDir, f), 'utf8');
    const m = txt.match(/@([a-z0-9-]+)/);
    if (!m) errors.push(`commands/${f}: no @skill reference`);
    else if (!names.has(m[1])) errors.push(`commands/${f}: references missing skill "${m[1]}"`);
  }
}

// no hard dependencies on removed third-party skills
const forbidden = ['grill-with-docs', 'implement-spec', 'ask-matt'];
for (const dir of dirs) {
  const txt = readFileSync(join(skillsDir, dir, 'SKILL.md'), 'utf8');
  for (const f of forbidden) {
    if (txt.includes('`' + f + '`') || txt.includes('/' + f)) {
      warnings.push(`${dir}: references optional/removed "${f}" — verify it degrades gracefully`);
    }
  }
}

if (warnings.length) {
  console.warn('WARNINGS');
  for (const w of warnings) console.warn('  - ' + w);
}
if (errors.length) {
  console.error('ERRORS');
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log(`OK: ${dirs.length} skills valid`);
