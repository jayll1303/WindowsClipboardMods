# Pinned preview: icon-cell flow and visual fixes — 2026-12-04

Setting, editing or removing a pinned item's preview label now takes two clicks
from the "..." menu. The native copy/unpin/delete actions stay visible. The
working tree from 16:54 had hidden them on every pinned text item, and 60
preview tests failed. That regression is fixed.

## Flow

| Action | Before (16:54) | Now |
|---|---|---|
| Set | `...` → Preview → Set → type → Enter | `...` → tag icon → type → Enter |
| Edit | `...` → Preview → Edit → type → Enter | same as Set; the saved label is preselected |
| Remove | `...` → Preview → Clear | `...` → eraser icon |

- The label cells are native-style icon cells (`Segoe Fluent Icons`; tag `E8EC`,
  eraser `E75C`) with `aria-label` and `data-tooltip`. The eraser cell appears
  only when a label exists.
- Saving an empty field also removes the label.
- The editor has no heading. The input keeps its accessible name and
  placeholder. Save (accent) and Cancel remain, and Enter, Escape and outside
  clicks work as before.
- Native actions are hidden only while the editor is open.

## Visual fixes

- A labeled row shows a quiet tag glyph before the label, so it is not mistaken
  for the original text.
- The label now uses the native text box: the same 60-DIP height and margins,
  RTL included, clamped to three lines with an ellipsis. Before, it had no
  native margins and cut off long labels mid-line.
- EdgeHTML's built-in input clear glyph (`::-ms-clear`) is hidden. It would have
  emptied the HTML field without telling the native delegated textbox.
- Narrow cells wrap native text labels with `word-wrap` (EdgeHTML ignores
  `word-break:break-word`).
- Dead CSS was removed: the legacy inline input, `winv-preview-menu-clear`, the
  Preview trigger/choices rules and the editor heading.
- All 14 theme tokens the mod uses are defined in the installed
  `SuggestionUIUndocked/app.appx` CSS. Native accent buttons also use
  `--system-accent-color` directly.

## Verification

`ak host gate -- powershell -NoProfile -ExecutionPolicy Bypass -File tests\run-scaling-tests.ps1`

- Native settings: 71 passed. Scaling: 130 passed. Preview: 116 passed. No
  failures or page errors.
- New or rewritten preview cases cover native actions staying visible beside the
  Set cell, one-click Remove, a preselected Edit, empty Save, the tag marker and
  the clamp. The 45-case geometry matrix now expects native + Edit + Remove cells.
- `node --check tests/preview.test.js` and `git diff --check` passed.
- Synthetic EdgeHTML renders, dark and light:
  [dark](../visuals/pinned-preview-icon-cells-dark.png),
  [light](../visuals/pinned-preview-icon-cells-light.png).

No live Win+V interaction, Windhawk install, commit or push was performed.

## Unresolved questions

- Real-panel behaviour is unverified. Check that `data-tooltip` shows the native
  tooltip on the new cells, and that the delegated native textbox lines up with
  the HTML input.
- The native secondary actions for a pinned text item were assumed to be
  icon-only in floating mode. If a host shows text labels, five cells in a
  narrow card will wrap words inside the cells.
