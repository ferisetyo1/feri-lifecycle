# Triage labels

The skills speak in five canonical triage roles. This file maps those roles to
the label strings used in this repo's tracker.

| Role | Label string | Meaning |
| ---- | ------------ | ------- |
| `needs-triage` | `needs-triage` | Maintainer needs to evaluate this issue |
| `needs-info` | `needs-info` | Waiting on reporter for more information |
| `ready-for-agent` | `ready-for-agent` | Fully specified, ready for an AFK agent |
| `ready-for-human` | `ready-for-human` | Requires human implementation |
| `wontfix` | `wontfix` | Will not be actioned |

When a skill mentions a role (e.g. "apply the agent-ready triage label"), use the
corresponding string from this table. With the local-markdown tracker these
appear as `Status:` lines inside ticket files.
