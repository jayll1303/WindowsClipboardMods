# Command theme: compatibility with every 1.6.0 feature

Date: 2026-12-22. Mod file unchanged since 8ff3ac4 (Git blob
`bace5873e92c490f0a8ea396fe1def2ed7c15583`); this pass changed tests only.
Every test named below runs with `theme: 'command'` unless it says native.
Suites: P = `tests/preview.test.js` (EdgeHTML), S = `tests/scaling.test.js`
(EdgeHTML with Windows' size provider), N = `tests/scaling-settings.test.cpp`,
M = `tests/winv-panel-script.test.mjs` (mock DOM).

| Feature (1.6.0) | With Command | Test | Real panel only? |
| --- | --- | --- | --- |
| Clipboard theme setting, unknown values | Works; unknown values give the native panel | N "theme setting" cases; P "Windows default and unknown themes keep the native panel exactly" | No |
| Panel width | Works; the config and requested width stay as set | N "Command with a wider, centered panel and fitted items" (new); P "Command rows line up with the search field at any panel width and scale"; S "Command keeps the scale ..." (new) | Real window size |
| Panel position (center) | Works; stays centered | N "Command with a wider, centered panel and fitted items" (new) | Where Windows places it |
| Scale content with the panel (scale override) | Works; same scale factors as native, also after a live change | S "Command keeps the scale for the default, wider and fitted panels ..." (new) | Default size with the title row collapsed (see below) |
| Clipboard item size | Works | P "Command keeps clip size, the Pinned view, quick-paste and label editing"; P "Command fits its rows with the hidden tab row, minimum visible items and a larger scale" (new) | No |
| Minimum / maximum visible items | Works; Command rows, key hints, title row | P "Command fits visible items by its one-line rows and the key hints"; P new hidden tab row test; P switching test (new); N title-row cases | Native resize of the real window |
| Minimum / maximum text lines | Do not apply by design (one line per clip) | P "Command fits visible items ..." (asserts no text card) | No |
| Hidden tabs | Works | P "themes keep Windows tabs, the hidden tabs and the hidden tab row"; P switching test (new) | No |
| Hide tab row | Works, also with min items and scale | P "themes keep Windows tabs ..."; P new hidden tab row test; S "Command with only Clipboard left removes the tab row ..." (new); M "Command with the tab row hidden ..." | No |
| Win+. emoji | Works; the row comes back on Emoji | M "Command with the tab row hidden: Win+. shows the row ..." | Real Win+. key |
| Opening on Clipboard (open script: reset search, focus) | Works; also closes Theme settings | P "opening the panel under Command resets the search, closes theme settings and honors the pinned shortcut" (new) | TryShow hook |
| Pinned button | Works | P "Command keeps clip size, the Pinned view ..."; P search in Pinned (new) | No |
| Pinned shortcut (Win+Alt+V) | Page side works (opens Pinned) | P open test (new) | Hotkey process in windhawk.exe |
| Clipboard search | Works | P "Command search on and off ..."; P new search tests | No |
| Quick-paste Alt+1-9 | Works, follows filters | P "Command search on and off ..."; P "Command keeps clip size ..." | No |
| Search + Pinned + Alt+1-9 | Works | P "Command search inside the Pinned view numbers and pastes only matching pinned clips" (new) | No |
| Preview labels: mask, edit, show original, clear | Works | P "Command draws one-line typed rows ..."; P "Command keeps clip size ..."; P "Command label menu shows the original, brings the label back, saves a new label and clears it" (new) | No |
| Labels + search | Works; label and original match, mask kept; editor keeps typing and Escape | P "Command search finds a labeled clip ..." (new); P "Command label editor opened from a filtered list ..." (new) | No |
| Image, file and no-preview clips | Works; same row height | P "Command shows image and no-preview clips as rows of the same height" (new); gallery render (image, file) | Real image and file data |
| Delete, Pin/Unpin, Clear all | Works through Windows' actions, no paste | P "Command clip menu pins, unpins and deletes ..." (new); P "theme menu clears history and opens settings" | Real removal from history |
| Settings changed while loaded | Works; switching keeps view, refits, restores native exactly | P "switching between Windows default and Command while the panel is open ..." (new); S live change in the scale test | Native title row collapse on a live switch |
| Disable / unload | Page restored, no theme state left | P "Command draws one-line typed rows ..." and most Command tests end with restore | Native title row restore on unload |
| Light / dark / high contrast | System follows Windows mode; high contrast rules present | P "Command with the System appearance follows Windows light and dark mode" (new); P "theme draft cancels, retries and applies an appearance" | High contrast colors in a real HC theme |
| Browser copies excluded from history | No test (native or Command) | None | Yes: runs in chrome/msedge and never reads the theme |

## Native theme

"Windows default and unknown themes keep the native panel exactly" and the
switching test check that Windows default keeps the 1.6.0 geometry, colors,
clip size and fitted height, also after Command was on. The native-only suites
(label, search, quick-paste, scaling, tab row) pass unchanged.

## Bugs

None found. One failing draft test was a fixture gap: a synthetic pin button
let its click bubble to the fixture's row-select handler. Windows binds row
selection in its own script, and the fixture's other Windows actions already
stop the bubble, so the synthetic button now does the same.

## Untested

- The live TextInputHost panel.
- At the default panel size with "Scale content" off and no fitted items,
  Windows computes the scale from the panel height. If Windows reports the
  32-DIP taller page after Command collapses the title row, content may scale
  about 9% larger. Only the real panel can show this.
- The real Win+Alt+V hotkey, real paste/delete, high contrast, and private
  browser copies.
