# Pinned preview inline input — 2026-12-04

The user reported that Set preview label did not respond in the real panel and
requested immediate editing in place. Work remains on
`feat/pinned-clipboard-preview`; all earlier uncommitted changes are preserved.

## Change

The pinned text item's native action menu now contains an editable label field
instead of a Set/Edit preview button. One focus or a click anywhere in its cell
activates that same input, with Save/Cancel and an optional Clear button inside
the cell. Enter saves; Escape cancels. An outside pointer action cancels the
draft and releases text delegation before the native action continues. Original
clipboard text and native paste/selection callbacks are unchanged.

The installed Windows `tabindex` binding adds `data-suggestionui-clickable`
separately. The previous custom controls set ordinary tabindex only and failed
the installed `isElementValidFocusTarget` predicate. The new menu cell, input and
buttons register both properties. This confirms a host focus-contract gap;
actual mouse routing in the user's TextInputHost was not traced in this run.

The input remains single-line at narrow widths. The editor is an in-flow group
inside its menu cell rather than an absolute dialog covering the clipboard row.
Same-ID native replacements retain the active group/input and draft while the
menu remains present, including partial preview initialization.

## Fresh evidence

Before production changes, the new Windows-focus and inline-input regressions
failed: 105 existing preview checks passed and three new checks failed. A fourth
regression subsequently covers the whole-cell click and outside native action.
The geometry matrix also checks the inline field/Clear control hit areas and
single-line input style. EdgeHTML reports single-line input whitespace as `pre`,
including when authored as `nowrap`; both nonwrapping values are accepted.

Final command:
`powershell -NoProfile -ExecutionPolicy Bypass -File tests\run-scaling-tests.ps1`

- Native settings: 71 passed.
- Scaling: 130 passed, zero failures or page errors.
- Preview: 109 passed, zero failures or page errors.
- Total: 310 passed, zero failures.
- Production page script and preview test JavaScript syntax checks passed.
- `git diff --check` passed.

Final suite artifacts:
`%LOCALAPPDATA%\Temp\opencode\winv-scaling-4895f19c1c5a4903a58b5524675a75d5`.

Synthetic EdgeHTML screenshots inspected with 410-pixel and 180-pixel cards,
including active input and native slide-in animation markup. The narrow final
render keeps the input on one line and wraps the buttons within the card:
`%LOCALAPPDATA%\Temp\opencode\winv-menu-diagnostic-4c6aaf1421124058b0db4364920f9e1d`.

No live clipboard access, Windhawk installation, commit, push or publication was
performed. Real Win+V click/typing still needs confirmation after the user
recompiles the updated source. Prior dated reviews refer to their earlier
revisions; this change has not received a new independent review.
