#!/usr/bin/env node
// Database bootstrap for the starter. Idempotent: running it twice is a no-op.
//
//   node db/setup.mjs           # create the demo table
//   node db/setup.mjs --seed    # create, then insert 3 demo rows
//   node db/setup.mjs --reset   # drop the demo table
//
// Replace `items` with your own schema. No migration framework on purpose: at
// starter size a single SQL file with `if not exists` is the whole story.
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { neon } from '@neondatabase/serverless'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const args = new Set(process.argv.slice(2))

async function loadEnv() {
  for (const file of ['.env.local', '.env']) {
    let txt
    try {
      txt = await readFile(join(ROOT, file), 'utf8')
    } catch {
      continue
    }
    for (const line of txt.split(/\r?\n/)) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line)
      if (!m) continue
      const value = m[2].replace(/^["']|["']$/g, '')
      if (process.env[m[1]] === undefined) process.env[m[1]] = value
    }
  }
}

const SCHEMA = `
create table if not exists items (
  id bigserial primary key,
  nama text not null,
  catatan text,
  dibuat_pada timestamptz not null default now()
);`

const SEED = `
insert into items (nama, catatan) values
  ('Contoh item pertama', 'Baris dummy dari db/setup.mjs --seed'),
  ('Contoh item kedua', null),
  ('Contoh item ketiga', 'Hapus sebelum rilis')
on conflict do nothing;`

async function main() {
  await loadEnv()
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL belum diisi. Lihat .env.example.')
  const sql = neon(url)

  if (args.has('--reset')) {
    await sql.query('drop table if exists items')
    console.log('Reset: tabel items dihapus.')
    return
  }

  await sql.query(SCHEMA)
  console.log('Skema: tabel items siap.')

  if (args.has('--seed')) {
    await sql.query(SEED)
    console.log('Seed: 3 baris demo ditambahkan.')
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e)
  process.exit(1)
})
