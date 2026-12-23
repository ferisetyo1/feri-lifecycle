# Triage labels

The skills speak in five canonical triage roles, plus `done` for verified
completion. This file maps those roles to the label strings (and local
`Status:` values) used in this repo's tracker.

| Role | Label string | Meaning |
| ---- | ------------ | ------- |
| `needs-triage` | `needs-triage` | Maintainer needs to evaluate this issue |
| `needs-info` | `needs-info` | Waiting on reporter for more information |
| `ready-for-agent` | `ready-for-agent` | Fully specified, ready for an AFK agent |
| `ready-for-human` | `ready-for-human` | Requires human implementation |
| `wontfix` | `wontfix` | Will not be actioned |
| `done` | `done` | Implemented and verified (GitHub issue closed) |

Area labels are `area:<slug>` and must match the ticket's `Area:` line. List
the areas in use here, for example:

- `area:backend`
- `area:frontend`
- `area:data`
- `area:devops`

When a skill mentions a role (e.g. "apply the agent-ready triage label"), use the
corresponding string from this table. With the local-markdown tracker these
appear as plain `Status:` lines inside ticket files; the same strings (plus
`spec`, `ticket`, `area:*`, `done`) are the GitHub Issues labels when published.
