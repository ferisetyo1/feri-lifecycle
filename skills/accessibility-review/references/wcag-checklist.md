# WCAG Core Checklist (code-level)

Run per page in scope. Each item: what to look for in code + the criterion
it maps to (WCAG 2.2 numbering). Only findings you can point at in code are
findings — the rest are `Missing verification`.

## Perceivable

| Criterion | Code-level check |
| --------- | ---------------- |
| 1.1.1 Non-text Content | Every `img` has meaningful `alt` (or `alt=""` + decorative); icon-only buttons have accessible names; canvas/SVG have text alternatives. |
| 1.3.1 Info and Relationships | Lists use `ul/ol/li`; tables have headers; form fields tied to labels (`htmlFor`/`id`); headings are real `h1–h6` in order. |
| 1.3.2 Meaningful Sequence | DOM order matches visual/reading order (no CSS-reordered surprises on primary flows). |
| 1.4.3 Contrast (Minimum) | Body text ≥ 4.5:1, large text ≥ 3:1 — check tokens/inline colors; flag computed values, don't eyeball. |
| 1.4.11 Non-text Contrast | UI component boundaries/icons ≥ 3:1 against adjacent colors. |
| 1.4.4 Resize / 1.4.10 Reflow | No fixed-px traps that break at 200% zoom; content reflows without horizontal scroll on small widths. |
| 1.4.12 Text Spacing | No `height`/`overflow: hidden` that breaks with user text-spacing. |

## Operable

| Criterion | Code-level check |
| --------- | ---------------- |
| 2.1.1 Keyboard | Every interactive element reachable/operable by keyboard; no pointer-only handlers on primary controls. |
| 2.1.2 No Keyboard Trap | Modals/drawers release focus (Esc closes, focus returns to trigger). |
| 2.4.3 Focus Order | Tab order follows the reading order; `tabIndex` misuse (positive values) flagged. |
| 2.4.7 Focus Visible | Focus styles not removed (`outline: none` without replacement); visible on every interactive element. |
| 2.4.11 Focus Not Obscured | Sticky headers/floating bars don't cover focused elements. |
| 2.5.3 Label in Name | Accessible name contains the visible label text. |

## Understandable

| Criterion | Code-level check |
| --------- | ---------------- |
| 3.3.1 Error Identification | Validation errors are rendered in text and programmatically associated (`aria-describedby`, role/`aria-live` as appropriate). |
| 3.3.2 Labels or Instructions | Every input labeled; required and format hints present. |
| 3.3.3 Error Suggestion | Errors say how to fix, not just that something's wrong. |
| 3.1.1 Language of Page | `lang` attribute set; language switches on mixed-language content where the app does so. |

## Robust

| Criterion | Code-level check |
| --------- | ---------------- |
| 4.1.2 Name, Role, Value | Custom widgets expose role/state (`aria-expanded`, `aria-selected`, `aria-current`) matching behavior; right element preferred over ARIA. |
| 4.1.3 Status Messages | Loading/toast/status updates announced via `aria-live`/roles — success and failure both. |

## Systemic findings

When one violation pattern repeats across pages (e.g. the shared `Button`
lacks focus styles), file **one** finding citing the shared source + the
pages affected, severity High if it hits primary flows — plus a
`Missing verification` finding recommending the cheapest durable check:
an automated a11y test at the app's seam (axe-core in the existing e2e
suite) or a CI scan, so the pattern can't regress silently.
