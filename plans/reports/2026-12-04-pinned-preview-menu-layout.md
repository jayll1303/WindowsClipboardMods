# Pinned preview menu layout repair — 2026-12-04

The user reported a live Win+V menu with native actions compressed into a thin
strip and gray separators occupying space where preview controls should appear.
Work is on `feat/pinned-clipboard-preview`; existing uncommitted work is preserved.

## Cause and repair

Windows' secondary-menu separator selector, including `:not(:last-child)`,
outranked the mod's separator rule. Those visible separators became extra grid
cells. The mod also used `align-content:start`, allowing icon-only action cells
to collapse to their intrinsic height at the top of a full-height card.

The production repair changes only these two layout rules: scope the separator
selector strongly enough to hide native separators in the floating custom menu,
and stretch its grid rows to fill the card.

## Fresh verification

The strengthened 45-case menu matrix and four new icon-only cases failed on the
old source: 49 preview failures, all reporting visible native separator tracks.
A focused EdgeHTML rendering also measured 24-pixel action cells in a 96-pixel
card before the repair. After the repair those cells fill the 96-pixel card.

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File tests\run-scaling-tests.ps1`

- Native settings: 71 passed.
- Scaling: 130 passed, zero failures or page errors.
- Preview: 105 passed, zero failures or page errors.
- Total: 306 passed, zero failures.
- `node --check tests\preview.test.js` and `git diff --check` passed.
- Fresh synthetic screenshots inspected at 410-pixel and 180-pixel card widths,
  including the native slide-in animation class after the animation settled.
  Native buttons and the preview action are visible without separator tracks.

Passing suite artifacts:
`%LOCALAPPDATA%\Temp\opencode\winv-scaling-7da82cdc4e984ffbbd2207a55736100f`.
Visual artifacts:
`%LOCALAPPDATA%\Temp\opencode\winv-menu-diagnostic-0f920c5342ab473a8effc591677e7f17`.

The 2026-12-03 review and hashes describe the earlier revision. This follow-up
has not received another independent review. No live clipboard access, Windhawk
installation, commit, push or publication was performed. The user must reload
the updated source in Windhawk to verify the real panel behavior.
