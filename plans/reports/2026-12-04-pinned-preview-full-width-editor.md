# Full-width preview editor — 2026-12-04

The user requested a modern full-width editing panel, with native copy/delete
actions hidden during editing and Save/Cancel styled to match the clipboard.
Work remains on `feat/pinned-clipboard-preview`; prior uncommitted work is preserved.

## Design brief

- Register: Product; compact Windows desktop clipboard utility.
- Scene: Quickly edit a pinned item's label inside Win+V.
- Direction: One full-card form with one primary action; preserve the existing host UI.
- Color: Existing Windows theme tokens; accent Save and neutral Cancel.
- Type: Inherited Segoe UI family, 12-DIP label/buttons and 14-DIP input before scaling.
- Signature: A wide field with a quiet, right-aligned action row.
- Dials: Low variance, restrained state transitions, medium density.

## Implementation

While editing, the existing custom menu cell spans the card and native action
cells are hidden through scoped CSS. Save/cancel restores those native controls;
their bindings and handlers are retained. The input/editor nodes, native text
delegation and exact-ID persistence remain intact.

The form uses a scaled four-pixel spacing rhythm, 12-DIP padding, a 32-DIP
control height, native field/stroke colors and four-DIP corners. Save uses the
system accent and its corresponding foreground. Cancel uses the same neutral
button tokens as the native clipboard header. Hover, pressed, keyboard-focus,
disabled, reduced-motion, RTL and high-contrast rules are present. Explicit
margins replace reliance on flex gap for the EdgeHTML host. Active editor/menu
animations are suppressed so the native textbox does not move after configuration.

The new input color selector preserves native delegated-text transparency;
otherwise the HTML and native text could be painted twice. Optional Clear
remains available for previously saved labels.

## Fresh verification

The four new dark/light full-width cases failed against the prior production
source because native actions still occupied the editing view. After the repair:

`powershell -NoProfile -ExecutionPolicy Bypass -File tests\run-scaling-tests.ps1`

| Suite | Passed | Failed |
| --- | ---: | ---: |
| Native settings | 71 | 0 |
| EdgeHTML scaling | 130 | 0 |
| Preview/native contracts and layout | 113 | 0 |
| Total | 314 | 0 |

Both browser suites report zero page errors. New checks include native action
hiding/restoration, input width, button theme colors and rounded corners at
180/410 pixels in both themes. The 45-case menu/editor geometry matrix still
passes across panel sizes and 50–200% item scale. Production/test JavaScript
syntax and `git diff --check` pass.

EdgeHTML reports a resolved radius as `calc(4px)` while omitting the shorthand,
and returns `transparent` for transparent text. Tests normalize those actual
representations instead of expecting Chromium-specific serialization.

Final integrated artifacts:
`%LOCALAPPDATA%\Temp\opencode\winv-scaling-e09a6e298d15491eb396dba3c60496eb`.

## Visual and interaction checks

Inspected native EdgeHTML screenshots for dark/light 410-pixel cards and a
180-pixel card. The active form uses the entire card; the narrow layout wraps
buttons without clipping. Snapshot palettes are synthetic theme tokens, not a
capture of the user's real clipboard or an exact extraction of their theme.

- Dark render: `winv-menu-diagnostic-6985ed0983e24c3ea534d136d77618ab`.
- Light render: `winv-menu-diagnostic-9836a687500546d89b669d129014e1a3`.
- Narrow render: `winv-menu-diagnostic-1e51a99165d74152a4acd63616e983ea`.

These directories are under `%LOCALAPPDATA%\Temp\opencode`.

The frontend skill's `render-check.mjs` ran on the synthetic scene at
375×812, 768×1024 and 1440×900: zero errors, one small-touch-target warning.
The warning is retained intentionally: these are compact desktop Win+V controls
that follow native item scaling, not mobile controls. Report/screenshots:
`%LOCALAPPDATA%\Temp\opencode\winv-preview-fullwidth-render-check`.

An isolated headless browser also verified actual hover, keyboard Tab focus,
empty-field rendering and Escape restoration. Save changes to
`brightness(0.94)` on hover, keyboard focus reaches Cancel with a visible ring,
and Escape restores native actions. No mouse, keyboard or clipboard operations
were sent to the user's real panel. State artifacts:
`%LOCALAPPDATA%\Temp\opencode\winv-preview-fullwidth-states`.

## Design critique

The initial weak points were the narrow editing column, browser-default buttons
and cramped spacing caused by unsupported flex gap. All three are addressed in
the inspected renders. Final rubric:

| Item | Score / 2 | Evidence |
| --- | ---: | --- |
| Brief fidelity | 2 | Full-card form and hidden native actions match the request. |
| Hierarchy | 2 | Accent Save is the single primary action. |
| Spacing | 2 | Scaled padding and explicit margins separate label, field and actions. |
| Alignment | 2 | Label/field share a left edge; actions align to the right. |
| Typography | 2 | Native family with distinct label/input sizes. |
| Color | 2 | Native theme tokens work in both light and dark samples. |
| Depth/shape | 2 | Existing card surface, restrained strokes and consistent corners. |
| States | 1 | Hover/focus/empty/restoration inspected; forced high contrast and disabled state not visually tested. |
| Responsiveness | 1 | No overflow; compact desktop controls intentionally remain below mobile touch-target size. |
| Restraint | 2 | No added decoration, icons or extra explanatory copy. |
| Copy | 2 | Existing Preview label, Save, Cancel and Clear wording. |
| Details | 2 | Styled controls, visible focus, reduced-motion rule and stable native text geometry. |
| Total | 22 / 24 | |

No new independent review, live Windhawk installation, commit, push or
publication was performed. Real panel appearance still needs confirmation after
the user recompiles the updated source.
