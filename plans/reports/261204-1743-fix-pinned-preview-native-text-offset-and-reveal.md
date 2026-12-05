# Pinned preview: native text offset, pencil icon, show original — 2026-12-04

Checkpoint commit `4abb7f0` holds the icon-cell flow. This report covers three
changes on top of it: typed text no longer drifts up and to the left, the edit
cell uses a pencil, and the second cell now toggles the original text. Clear
moved into the editor.

## Text offset while typing

The user saw typed text sit higher and further left than the field. Pressing
the Windows key appeared to fix it.

Cause: `DelegationModel.configureDelegationTextBox` places Windows' native
textbox over the input's border box (`getBoundingClientRect`, `offsetWidth`,
`offsetHeight`), and the native box draws text with its own inset. The mod's
input had 4/8 px padding and a 1–2 px border, so the native text ignored that
inset. Pressing Windows takes focus away and stops delegation, and the HTML
text then shows in the right place. The user's screenshot shows the HTML
selection colour, which fits this. The native search box avoids the problem
with `padding:0; border:0` on its `<input>` and its frame on a container.

Fix: the input now sits inside a `.winv-preview-field` wrapper. The wrapper
carries the padding, border, radius, background and focus underline; the
underline is toggled by a class because EdgeHTML has no `:focus-within`. The
input fills it with no padding or border. A regression check asserts that the
input's padding and border are zero.

## Menu and editor

- Edit cell: pencil `E70F`.
- The second cell appears only when a label exists. It shows an eye `E890`
  ("Show original text") or, while revealed, `ED1A` ("Show preview label").
  Clicking it swaps the row's display and closes the menu through the item's
  native `hideSecondaryViewAsync()`, so the result is visible. The reveal state
  is kept in memory only and resets whenever the label changes.
- The editor shows Clear on the left when a label exists, with Save and Cancel
  on the right. Saving an empty field also clears.

## Verification

`ak host gate -- powershell -NoProfile -ExecutionPolicy Bypass -File tests\run-scaling-tests.ps1`:
71 native settings, 130 scaling and 118 preview cases pass, with no page errors.
The new cases cover show original/label, closing the menu, Clear by click and
by keyboard, and the input inset. Synthetic renders:
[dark](../visuals/pinned-preview-icon-cells-dark.png),
[light](../visuals/pinned-preview-icon-cells-light.png).

## Unresolved questions

- The offset fix copies the native search box's input contract, but it is
  unverified in the live panel. If text is still off vertically, the native
  textbox's own vertical inset needs a different field height.
- Should the revealed state reset when the panel closes? It currently lasts
  until the label changes or TextInputHost restarts.

## Follow-up 2026-12-05: double-painted label text

After the field fix, the live panel showed two copies of the label: a
selection-highlighted copy higher up, and the native copy below it. The
editor called `input.select()`. EdgeHTML paints selected text in highlight
colours even when the input's text is transparent, and Windows' native textbox
never receives that selection, so typing appended rather than replaced.

Fix: when native text takes over (`winv-native-text`), the HTML selection is
collapsed to the end and `::selection` is made transparent. Only the native text
paints, and the caret sits after the saved label. The regression case fails
without the collapse ("HTML selection stays painted under the native text") and
passes with it: 71 + 130 + 118 cases, no failures.

The vertical position of the native text inside the field is still unverified in
the live panel.

## Follow-up 2026-12-05: keep the "..." button while the menu is open

The live panel showed that, once the menu was open, the mod's full-width menu
covered the content's "..." button, so there was no way back. Windows itself
gives the menu 81 scaled pixels per action and pushes the full-width content
left, so the content's action column stays visible.

The menu now keeps that native layout. Its width is capped at
`100% - strip - 16px` (scaled). The strip is the content's "..." column plus its
border, measured in JS when the menu opens (`--winv-preview-strip`), so it holds
at any item scale. The cells share the remaining width, and wrap onto another
row only below 40 scaled pixels each. The editor still takes the full card,
since Cancel and Escape close it.

The geometry matrix and the icon-only cases now check that "..." stays
visible and hittable at 180/327/410/540 px and 50–200% item scale. Result:
71 + 130 + 118 cases, no failures.
