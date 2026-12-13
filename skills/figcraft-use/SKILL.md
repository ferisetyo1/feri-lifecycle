---
name: figcraft-use
description: >-
  MANDATORY prerequisite before every FigCraft design write (create_node,
  set_properties, batch, run_command, type_text, or anything that mutates a
  document). It is the FigCraft equivalent of figma-use: same incremental
  workflow, different API. Use when the user wants to create, edit, inspect, or
  export a design in FigCraft, or when UI work must land in a design file (a
  .fig export). Requires the FigCraft MCP server; optional in this repo.
---

# figcraft-use — FigCraft Authoring Skill

FigCraft is the **authoring engine**. All canvas work happens in FigCraft through
the `figcraft` MCP tools; the document is then exported as `.fig`. Implementation
code is read from the design file or the project's canonical design tool, never
from the FigCraft working document.

Pipeline (do not skip a step):

1. Author/edit in FigCraft (`figcraft` tools).
2. Verify: `design.audit`, `screenshot`, `inspect_document`.
3. Export: `figcraft.export({ format: "fig", path })`.
4. Import the `.fig` into the project's canonical design file (Figma or the
   project's chosen design-of-record).
5. Only after the canonical frames exist, implement from them.

A `.fig` export is a file, not a merge: it opens as a new file, so the frames are
moved into the canonical project file. Do not claim the design is final until
they are there.

## 1. Critical rules

1. **No JavaScript execution.** FigCraft is driven by typed tools and commands,
   not plugin code. There is no `use_figma` equivalent — do not paste Plugin API
   scripts. Discover behaviour with `list_commands` and `run_command`.
2. **Inspect before writing.** `inspect_document` / `get_node` first; ids are
   document-local and shift after undo, delete or reopen. Never reuse an id from
   an earlier session.
3. **One change per call.** Create structures, then properties, then styles.
   `batch` is for steps that must be atomic (one undo step), not for cramming a
   whole screen into one call.
4. **Return/record ids.** Every created or mutated layer id goes into your notes
   or the design doc; later calls can only reference ids you still know.
5. **Colours are hex strings** (`"#3366FF"`, alpha `"#00000040"`), not 0–1
   objects. Sizes and coordinates are page units, 1 unit = 1 px.
6. **`set_properties` rejects unknown keys.** Read the key list (`list_commands`
   filter `node.set`) instead of guessing.
7. **Auto-layout owns child position.** Inside a layout frame, do not set x/y;
   set `layout`, `gap`, `padding`, `mainAlign`, `crossAlign`, `sizingH/V`.
8. **Fonts:** a missing family silently draws in a fallback and reports it in
   `warnings`. Read warnings; never ignore a font warning on a final design.
9. **Undo is per command/batch.** Use `undo`/`redo`; a failed `batch` with
   `onError: "abort"` leaves the document untouched, so fix and retry.
10. **`.fig` export is experimental.** It returns `warnings` for everything left
    out (effects some renderers drop, unusual fills, prototype wiring). Non-empty
    warnings mean the target tool will not match the FigCraft document exactly —
    resolve or record them before calling the design final.

## 2. Tool map

| Need | Tool |
|---|---|
| Full document state, tree, styles, variables, undo history | `inspect_document` |
| One subtree, deep | `get_node` |
| Create layer (optionally children in the same call) | `create_node` |
| Change properties (one undo step) | `set_properties` |
| Several commands, one undo step, `$ref`/`$step` chaining | `batch` |
| Any menu action / panel action | `run_command` |
| Discover command ids and params | `list_commands` |
| Selection | `select` |
| Visual check | `screenshot` |
| Compare built page against a frame | `compare_design` |
| Implementation-facing tree | `design_context` |
| Code component links | `component_mappings`, `sync_mappings` |
| Assets (original bytes) | `export_assets` |
| Export `.fig` / `.png` / `.svg` / `.pdf` | `export`, `save_file` |
| Open `.figcraft`, `.fig`, `.sketch`, `.xd`, `.svg`, image | `open_file` |
| Save document | `save_file` |

Command families worth knowing (`list_commands` filter): `node`, `layout`,
`align`, `component`, `variable`, `style`, `text`, `page`, `export`, `design`.
Useful specific ids: `component.create`, `component.combineVariants`,
`component.addProperty`, `component.bindProperty`, `variable.createCollection`,
`variable.create`, `variable.bind`, `style.create`, `style.apply`, `design.audit`,
`design.fix`, `design.assert`, `design.rules`, `page.add`, `page.rename`.

## 3. Incremental workflow

```
Step 1: Inspect   — inspect_document (pages, existing components, styles, variables, naming)
Step 2: Tokens    — variables/styles, matching what the file already uses
Step 3: Components— one component per reusable UI piece, then variants
Step 4: Compose   — frames from instances, real auto layout
Step 5: Audit     — design.audit (+ design.fix), screenshot, inspect_document
Step 6: Export    — export { format: "fig" }, read warnings
Step 7: Canonical — import .fig, move frames into the project's design file
```

Validate after each step; never build on a broken foundation.

## 4. Conventions

Match the document before imposing anything: page names, layer names, style and
variable names, component naming (`Property=value` for variants). When the
document is empty, follow the project's own convention (for example
`<Role>/<Name> — <route>`, desktop and mobile frames on their own pages, colour
and text tokens on a token page).

## 5. Pre-flight checklist

- [ ] Document inspected this session; ids are fresh
- [ ] `set_properties` keys are valid (`list_commands` filter `node.set`)
- [ ] Auto-layout children positioned by layout, not x/y
- [ ] Reusable UI is a component + instances, not duplicated layers
- [ ] Styles/variables created and bound, not raw hex on every layer
- [ ] `design.audit` run; fixable findings fixed (`design.fix`) or recorded
- [ ] `screenshot` reviewed: no clipped text, no overlap, correct spacing
- [ ] `inspect_document` confirms hierarchy, counts, names
- [ ] `.fig` exported to a path, `warnings` read and resolved or recorded
- [ ] `.fig` imported into the project's design file, frames moved into the canonical file
- [ ] Design doc lists the `.fig` path and the canonical frame links

## 6. Handoff to code

The FigCraft document is not the implementation source. After the canonical
frames exist, read them from the project's design tool (for Figma, load the
`figma-design-to-code` guidance and call `get_design_context`). FigCraft
`design_context` is only a pre-check while designing.
