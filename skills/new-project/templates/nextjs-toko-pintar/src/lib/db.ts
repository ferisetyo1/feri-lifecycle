// lib/db — the Neon client. Server-only: never import this from a 'use client' file.
//
// The starter renders dummy data, so nothing calls this yet. When a real read
// lands, import `db()` inside the server component / route handler.
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let client: NeonQueryFunction<false, false> | null = null;

/** True when DATABASE_URL is set; pages can fall back to dummy data otherwise. */
export function dbReady(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function db(): NeonQueryFunction<false, false> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL belum diisi. Lihat .env.example.");
  client ??= neon(url);
  return client;
}

/** Several reads against one snapshot (read-only transaction). */
export function readBatch(queries: Parameters<NeonQueryFunction<false, false>["transaction"]>[0]) {
  return db().transaction(queries, { readOnly: true });
}
