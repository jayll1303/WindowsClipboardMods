---
title: Win+V Panel Tweaks 1.7.0
date: 2026-12-22
summary: "Added the theme engine with the Command theme and the List layout on top of 1.6.0; the native panel is unchanged with Windows default. Live panel test pending."
---

# Win+V Panel Tweaks 1.7.0

## What happened

The owner approved a first theme release: the shared theme engine and the
Command theme only, as 1.7.0 on the 1.6.0 release line. Work is on
`jayll1303/winv-command-theme`, based on `origin/release/winv-1.5.x`
(`c37734a`). Before starting, that branch's mod file was compared with the
head of the open upstream PR ramensoftware/windhawk-mods#9024
(`6e90aac`): they are identical.

The theme code was ported from `feat/theme-concept-parity` (`10b3cd6`), which
was built on 1.4.0 and still had Panel height (%). It was not merged: the
engine and Command were carried over by hand onto 1.6.0's item fitting, panel
position, scale override and hidden tab row.

## Scope

- `clipboardTheme` offers `native` (Windows default, the default) and
  `command`. The other eight presets, their palettes and CSS stay on
  `feat/theme-concept-parity`.
- Theme settings keeps its Layout control, which lists only List. Grid,
  Shelf and Split code (cards, grid and shelf arrow keys, the Studio preview
  pane, the bar and pane menu placements) is left out. A new layout is added
  to the Layout control and the `data-layout` selectors.
- A saved theme name this release lacks keeps the native panel, natively
  (`IsTheme`) and in the page script. Saved options with a missing layout or
  invalid values read as Command's defaults; storage rejects other preset
  names.
- Panel height (%) was not brought back. Studio's and Shelf's default panel
  shapes went with them.

## Sizing with one-line rows

1.5.0 sizes text cards by line count and fits the panel by item count.
Command rows hold one line, so:

- Command rows never get the line-limit class; the text line settings apply
  only to Windows' cards (stated in the readme and the two setting
  descriptions).
- The ruler for "Minimum visible items" measures a Command row instead of a
  Windows card when the theme is on.
- The fitted height adds the key hints at the bottom.
- The page still counts the 32-DIP title row. While the theme collapses that
  native row, `ResizePanel` subtracts it, and a change of the collapsed state
  re-applies the fitted height, so switching theme on or off with the same
  fitted value doesn't leave a 32-DIP gap or overlap.

With the hidden tab row, the theme's sticky header moves to the top. Win+.
still shows the row on Emoji.

## Changelog for the upstream PR

<!-- changelog:start -->

* New "Clipboard theme" setting with a Command theme: a search bar with a "..." menu, All and Pinned tabs, one line per clip with a type icon or color swatch, outlined Alt 1-9 chips and key hints. Windows default keeps the native panel.
* Theme settings in the "..." menu change the appearance, material, accent, density, corners and animation, saved per Windows account. Layout lists List for now.
* With a theme, a clip's "..." or a right-click opens its menu as a popup without moving the clips; Clear all moves into the header menu.
* Panel width and position, item fitting, clip size, hidden tabs and the hidden tab row, pinned labels, search and quick-paste work with the theme. Command rows always show one line, so the text line limits apply only to Windows' cards.

<!-- changelog:end -->

## Verification

All on Windows 11 build 26200, mod Git blob
`c76a0f83bc837f85a2ecc78c8b0a8a543cff0723`, with synthetic history only:

- `node --test tests\winv-panel-script.test.mjs`: 23 passed.
- `tests\run-scaling-tests.ps1`: 160 native settings, 87 storage, 19 bridge,
  134 scaling and 142 EdgeHTML preview checks passed (276 browser checks).
  A deliberate regression (line limits on Command rows) made the fit case
  fail, so the new cases do detect it.
- Upstream `scripts/compile_mod.py` with `C:\Program Files\Windhawk` built
  x86, x64 and ARM64 DLLs.
- Upstream `.github/pr_validation.py` (test mode, Python 3.13.7 embeddable)
  reported no errors and no review items; symbol extraction succeeded.

Rendered Command with `-Gallery command` and compared it with
`docs/theme-concepts/command.png`. The test render differs from the concept:
it shows the Windows tab strip above the search bar, a lighter rounded search
field without a visible caret, the "..." outside the search field, no pin
glyph next to the Pinned tab, no separator line under the search bar, smaller
rows at 360 px, and a thumbnail with its file name rather than its size.

Not tested: the live TextInputHost panel, including the collapsed title row,
the fitted height without it, colors over the real host, Translucent, real
paste and delete. The owner does the live test.
