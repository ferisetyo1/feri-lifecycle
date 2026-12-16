// lib/roles — the permission matrix. Pure module: no DB, no React, so the
// sidebar (client) and the server guards read the same table.
export const ROLES = ['admin', 'staf'] as const

export type Role = (typeof ROLES)[number]

export const ROLE_LABEL: Record<Role, string> = {
  admin: 'Admin',
  staf: 'Staf',
}

export type Area = 'dashboard' | 'produk' | 'laporan' | 'pengaturan'

const ALL: readonly Role[] = ROLES
const ADMIN: readonly Role[] = ['admin']

/** Read areas are open to every role unless listed here. */
const AREAS: Record<Area, readonly Role[]> = {
  dashboard: ALL,
  produk: ALL,
  laporan: ALL,
  pengaturan: ADMIN,
}

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value)
}

export function can(role: Role, area: Area): boolean {
  return AREAS[area].includes(role)
}
