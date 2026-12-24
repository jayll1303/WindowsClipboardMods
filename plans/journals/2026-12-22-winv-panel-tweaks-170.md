---
title: Win+V Panel Tweaks 1.7.0
date: 2026-12-22
summary: "Added the theme engine with the Command, Compact and Terminal themes on top of 1.6.0; the native panel is unchanged with Windows default. The owner checked the three themes and the smooth opening on their own panel."
---

# Win+V Panel Tweaks 1.7.0

## What happened

The owner approved a first theme release: the shared theme engine and the
Command theme only, as 1.7.0 on the 1.6.0 release line. Work is on
`jayll1303/winv-command-theme`, based on `origin/release/winv-1.5.x`
(`c37734a`). Before starting, that branch's mod file was compared with the
head of the open upstream PR ramensoftware/windhawk-mods#9024
(`6e90aac`): they are identical. That PR merged on 2026-12-22 (upstream
`7501fad`); upstream main's mod file is the same blob as this branch's base
(`dcf0f7e`), so nothing from upstream needs merging.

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

Changed on 2026-12-23: the text line limits work with themes too (last section).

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
* New Compact theme: one-line rows about half as high as Command's, with small colored type icons and Alt 1-9 labels. Compact is always light; Command follows Windows' light or dark mode.
* New Terminal theme: green on black in a monospace font, one double frame around the whole panel, a prompt in the title row, three-letter type codes and an inverted selected row.
* Themes show their own title in the panel's title row: "Clipboard" and Win+V, or "Emoji and more" and Win+. on the other tabs. Terminal shows a prompt.
* On a narrow panel or at a large clip size, theme rows keep room for the text: the Alt labels shorten to their number first, then the padding, type icons and thumbnails shrink, then the icons and thumbnails are hidden.
* With a theme, a clip's "..." or a right-click opens its menu as a popup without moving the clips; popups stay inside the panel at any width and clip size. Clear all moves into the header menu.
* Panel width and position, item fitting, clip size, hidden tabs and the hidden tab row, pinned labels, search and quick-paste work with the themes. With the default text line limits, theme rows show one line; any other limits apply to them as they do to Windows' cards.
* With item limits set, the panel no longer changes its height by one pixel back and forth at some fractional display scales.
* Fixed: screen readers read the original text of an item with a preview label. They get the label now, until the original is shown.
* Fixed: changing the mod's settings while a preview label was being typed lost the text, and saving from the menu left open afterwards failed.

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

## Review follow-up: Command against its concept

The review of the first build found the rows 8 px right of the search field
(x=24-352 against 16). Cause: Windows centers the clipboard list inside
`expanded-view-content-lists-item` and its font-size container and sizes it
from the panel width, while the port gave the list a left margin only; the
header also relied on Windows' own 2 px header margin next to a 14 px one.
The list now fills its wrappers with the header's 16 px (scaled) margins on
both sides, and the header's own margin is zero.

Missing touches had one shared cause: lengths written as `'-' + u(n)` became
`-calc(...)`, which is invalid CSS, so EdgeHTML dropped the tab underline and
the rule under the search field. Scaled negative lengths are now `u(-n)`, and
the underline and the selected row's accent bar are pseudo-elements. Also
added: "..." inside the search field, pin glyph beside Pinned, a filled pin
after any pinned clip's name, and tag, `</>` and lines marks.

At the default panel height the key hints now start where the last whole row
ends, so no row is cut; item fitting keeps counting only the hints' own
height.

Verification, mod Git blob `bace5873e92c490f0a8ea396fe1def2ed7c15583`:

- `node --test tests\winv-panel-script.test.mjs`: 23 passed.
- `tests\run-scaling-tests.ps1`: 160 native settings, 87 storage, 19 bridge,
  134 scaling and 145 EdgeHTML preview checks passed (279 browser checks).
  Reverting the edge fix failed the new alignment case at every width and
  scale, and keeping the key hints at their own height failed the new cut-row
  case.
- Upstream `compile_mod.py` built x86, x64 and ARM64; `pr_validation.py`
  reported nothing; symbol extraction succeeded.

Remaining differences from the concept are listed in
`docs/clipboard-themes.md`. The live panel is still untested.

## Review rounds after the first live build

The owner tested blob `bace5873` on the real panel and found it fine. Four
review rounds followed on synthetic history only; none of their builds has
been checked on the live panel.

1. Compatibility (`caf8fdf`, `2735c1c`): every 1.6.0 feature was run with
   Command on, recorded in `plans/reports/261222-1049-command-feature-compatibility.md`.
2. Review fixes (`696478a`, `53272da`, `696af29`): popups in a panel fitted
   to one clip scroll and keep focus in view; clip details (file names) are
   never read for labeled or protected clips; the collapsed title state is
   cleared when the panel is released; unshipped theme names left the gallery.
3. Fix round 2 (`473913d`, `49e8e87`): the clip menu and label editor, sized
   in clip units, overflowed sideways at 50% width and 200% clip size (Save
   and Cancel at x=219-363 in a 180 px panel). All four popups now take at
   most the panel's width and are clamped on both axes; a 64-combination sweep
   covers width, clip size, height, search and list ends. A clip deleted while
   its details were loading behind a filter is no longer read.
4. Narrow rows (`543e190`, `4bd2adc`): at 180 px the row text was 16 px at
   100% clip size and 0 px at 150% and 200%. Rows now step down (Alt chips,
   then padding, icons and thumbnails) until text keeps four times its font
   size and twice beside a hovered clip's actions; at 200% a pinned clip keeps
   about three. The default 360 px, 100% layout is unchanged.

## Owner decisions: known issues, then fixed

The owner first decided to ship with two known issues, then, after the
measurement below, to fix both before shipping:

- In a panel too short to show the whole label editor, Tab to Clear, Save or
  Cancel, or scrolling the editor, moved the label field; `checkPosition`
  (preview editor) read that as the row moving and closed the editor,
  dropping the unsaved label. Seen at 180x198 and 360x150.
- After keyboard use in a scrolling menu, a wheel scroll re-placed the menu
  (`moved` on document scroll, then `placeMenus`, which revealed the focused
  item on every pass), so it jumped back.

Measured on `35c6646`, in EdgeHTML at 360 px with eight sample clips, labeled
pinned first and last clips, search on and off, tabbing through every editor
button and scrolling the editor with frames and scroll events waited for: the
default list area (332 px) was safe at 100% and 150% clip size and closed the
editor at 200% (editor 468 px, second Tab or a scroll). So the issue reached
the default panel at a valid clip size.

Cause, confirmed: Windows places its own text box once at the label field
(`textBoxPositionAndSize`); the Command clip popup was one scroll container,
so `revealFocus` on Tab, or a scroll, moved the field and `checkPosition`
closed the editor. With only that close disabled on `35c6646`, the closings
stopped and the native "moved text box" tests failed instead.

Fix, in Command only (the native panel's editor is unchanged):

- The editing popup never scrolls. Its field stays put and only the buttons
  under it scroll; `revealFocus` scrolls that area, never the popup, and a
  placement pass resets the popup's own scroll.
- When the field and a row of buttons would not fit, the "Edit label" heading
  and hint are hidden, decided once per available height so the field does
  not move while the editor is open.
- A wheel over the editing popup scrolls only its buttons and never reaches
  the list behind it.
- Placement measures a popup's natural width only when the panel width or the
  editor changes. Measuring on every pass re-wrapped the buttons and reset
  where they were scrolled.
- A menu reveals its focused item only when it opens; focus moves reveal
  through `focusin`. Wheel scrolls keep their position.

Closing still happens for Escape, a hidden panel, a deleted clip or a history
without it, and for the list itself scrolling behind the popup, which moves
the clip.

## Live panel on 6f86f7e: strips, four rows, two sizes per open

The owner ran `6f86f7e` in the real panel (1.25 scale, search off, GIF,
Kaomoji and Symbols hidden, five items) and found an unthemed strip above and
below the page, four rows with a scrollbar, the panel resizing on each open
(requested 438, 400, 403, 400, 403) and a loose look.

Proven from the screenshot (504 px panel = 403 DIP): the WebView was 464 px =
371 DIP = 403 - 32, centered with 19 px of the native background above and
below. Windows sizes the WebView to the requested height minus the 32 DIP
title row whether that row shows or not, so collapsing the row and stretching
the elements up to the title's grid did not give the page the space; the mod
also asked for the fitted height minus 32, so the page got 32 DIP less than it
measured, one row short. Which element holds the explicit height is not
proven; the new layout log names it.

The replay of the owner's panel (`-Owner old` with the `6f86f7e` source)
gives 400 > 403 on each open, as in the log: while the panel closes or
renders, no clipboard header shows, the page sent 0, and each open started at
Windows' 400 before the fit. The 3 DIP between 400 and the fit match the
height Windows reports to the page lagging the WebView; that part is a
hypothesis the log can settle.

Changes:

- The title row keeps its 32 DIP; its contents are collapsed and it takes the
  theme's background color, which the page sends. Nothing is subtracted.
- A fitted page fills the WebView (`100vh`), and the page keeps its last
  fitted height while no view shows. The replay settles at one height per
  open.
- Without search the header is a tab bar on a rule with "..." at its end;
  Windows' tabs sit 8 units closer; the key hints are 32 units with the rows'
  margins; Windows' scrollbar runs beside the rows only.
- Rows that Windows' Up and Down focus under the key hints or the sticky
  header are scrolled clear.
- The native log reports the panel's layout once per change and the fitted
  height with its parts, sizes only.

## Review fix round 1 on 2be572a6

The independent review of blob `2be572a6` asked for four changes. Each was
reproduced by a new test that fails on `2be572a6`:

1. Windows default, Maximum visible items 1, history emptied, then Maximum 0:
   the page kept the last fitted height (heights sent: only the fit) because
   the branch that keeps the clipboard's height while no rows show ran with
   item fitting off. It now runs only while item fitting is on, so 0 is sent.
2. A failed label save in Command: the message was a line under the buttons
   in a popup of fixed height. At 360x150 the popup grew and moved the field,
   which closed the editor and lost the draft; at 180x198 and 360x368 (200%)
   the buttons' area shrank to 16-27 px and the field covered Save. A first
   try that reserved the message's line from the start broke the tightest
   editors (a panel fitted to one clip), so instead the message scrolls with
   the buttons and the popup keeps the height it opened with.
3. A clip search hid before the history lookup returned was still read. Clips
   that search or Pinned hide are now checked before each read and each
   result, and are read once they show again.
4. The embedded readme still said the title row was collapsed and its space
   reused; it now describes the painted row that keeps its place.
   `docs/clipboard-themes.md` already did.

The owner replay (`-Owner new`) prints the same sizes and renders a
byte-identical image before and after these changes.

## Final state

- Commits on `jayll1303/winv-command-theme` after `237c4f7`: the review fixes,
  their tests, and this journal update.
- Mod Git blob `f7e1f4aa19d12275264b7529a3cd73997a3c9969`.
- `node --test tests\winv-panel-script.test.mjs`: 23 passed.
- `tests\run-scaling-tests.ps1`: 166 native settings, 89 storage, 19 bridge,
  136 scaling and 170 EdgeHTML preview checks passed (306 browser checks).
- `tests\run-scaling-tests.ps1 -Owner old` replays `6f86f7e` at 1.25 scale with
  the owner's settings: 400 > 403 on each open, strips, four rows.
  `-Owner new` gives 408 on each open, five whole rows and the band in the
  theme's color, identical before and after the review fixes.
- Upstream `compile_mod.py` built x86, x64 and ARM64; `pr_validation.py`
  reported no errors; symbol extraction succeeded.
- Live panel: on 2026-12-23 the owner ran `4af8411` (blob `2be572a6`) in the
  real Win+V panel with their own setup (about 1.25 display scale, search
  off, GIF, Kaomoji and Symbols hidden, five items) and found it good. The
  review fixes change nothing in that setup's replay; they were not checked
  live.
- Known limits: the theme-colored band above Windows' tab row (the kept title
  row), and the older, separate IME Enter issue in search.

## Terminal joins 1.7.0 (2026-12-23)

1.7.0 had not been released, and the owner chose to ship Terminal beside
Command in it, after dropping a trial of the Compact preset. Work is on
`jayll1303/winv-terminal-theme`, from the merge of the Command branch
(`fe9fb9a`).

- Row sizes, margins, key hints and type marks moved from the shared code into
  each preset. Command's pictures stay identical.
- Terminal's frame has to include the title row, which is XAML above the page.
  The page's `paint` message, which carried only a color, now also carries the
  frame's color and two short texts. The mod adds its own grid of borders and
  text blocks to the title row, without event handlers, so nothing of the mod
  stays in the panel after unload.
- Bug found by running the title code on real XAML elements in a hidden
  window: the saved state of the title row held weak references, which XAML
  elements lost while still on screen, so parts of the native row stayed
  hidden after switching back to Windows default. The state now holds the
  elements themselves until it restores them. This affected Command too.
- EdgeHTML blurs borders thinner than one CSS pixel at 1.25 scale, so the
  frame's lines are backgrounds of whole device pixels.

The first build was checked with the quick tests only; the long matrix came
after the owner had accepted the look (see [Final checks](#final-checks-2026-12-23)).

## Theme settings removed (2026-12-23)

After seeing Terminal the owner removed the in-panel Theme settings: each theme
now has one fixed look. The page of controls, its storage message and the
options it saved are gone, with the layout choice, the OLED and translucent
surfaces and the custom accent. Command used to stay dark by default; it now
follows Windows' mode. The panel's script runs once per page load, so the
open script passes Windows' current mode and a change shows at the next open.
Options an earlier build stored stay in Windhawk's storage, unread. The header
menu holds only Clear all, so it is not shown in the Pinned view.

## Compact joins 1.7.0 (2026-12-23)

The owner found that Compact's problem was the empty space at the top, not its
rows, so Compact is back with its colors, icons and spacing as preset data.

- Where the concept and the real panel conflict, usability in the panel wins;
  `docs/clipboard-themes.md` lists the differences.
- Compact has no key hints; the footer is a blank band, so a last row is never
  cut. A fit keeps two rows' height (`leastRows`), because the label editor
  does not fit in a panel one Compact row high, and the band covers the second.
- An image with a known file name shows a picture icon. One without shows a
  small thumbnail, because a size alone doesn't tell screenshots apart.
- The long popup and label editor sweeps run in full for Command and over half
  of the combinations for Compact (`WINV_TEST_FULL` runs all of them).

## Titles for Command and Compact (2026-12-23)

The empty title row was what made both themes look unfinished; Terminal, which
drew a prompt there, did not have the problem. All three now send a style, two
colors, an inset and two texts, and one function in the mod draws them.

- The title starts and ends where Windows' tabs, the header and the rows'
  content do. For Compact that moved the tabs and the Alt labels 6 units.
- Over Windows' other tabs the title says "Emoji and more" and Win+., because
  "Clipboard" would be wrong there.

## Opening without a flash (2026-12-23)

Windows empties the clipboard's list on every open and builds it again when
the history has been read. The mod drew the new rows from a timer, so a frame
with Windows' own cards could come first, and it took the theme's key hints
away while the list was empty. Now a mutation observer draws new rows before
the page can paint, and the theme stays while the list loads. Hiding the panel
until it is ready was rejected, because it could stay hidden.

The owner tried this in the real panel (mod blob `0047a115`) and accepted it.
The release differs from that file in four places:

1. When the list has not come after three seconds with the panel open, the key
   hints go until the next list. In the tested file they stayed until then.
2. The tabs keep their place on Emoji and the other tabs. They used to jump 4
   units (6 in Terminal) lower than in the Clipboard view.
3. The short label editor in Terminal has less padding, because its field
   covered the buttons in a panel fitted to one clip at 150% and 200% clip size
   without search.
4. Readme text and comments.

## Final checks (2026-12-23)

- The one failure the postponed matrix found in the mod was the Terminal label
  editor above. All other failures were Terminal's numbers missing in the tests.
- The test samples held a path that looked like a real one, and the picture of
  the Pinned button showed real clips. The path is a made-up one now and the
  picture a test render. Older commits still hold both.

## Compact is always light (2026-12-23)

In the live panel the owner found a scrolled row showing at both sides of
Compact's header, and that dark Compact looked like Command in another color.

- The header now covers rows as wide as Compact's. Page Up and Page Down focus
  before they scroll, so the row is revealed again after them.
- Of two drafts, a neutral dark Windows list and the concept as drawn, the owner
  chose the concept: one light palette, also while Windows is dark.
- The whole panel is light, not only the Clipboard view, because Windows' page
  takes all of its colors from variables. Leaving Emoji dark would have flashed
  on every tab change.
- Not yet checked in the live panel: the WebView's background color, the
  text Windows writes in the two fields, and the first open after sign-in,
  which can show Windows' dark panel until the script runs.

## Settings win over the theme (2026-12-23)

The owner's rule after trying the light Compact: a theme changes only the look,
and every other setting must still hold. An audit of every setting with Windows
default and the three themes found these that did not:

- Text line limits were ignored in all themes. They now work like Windows'
  cards, except at the default 3 and 3, where a theme keeps its one-line row.
  The mod can't tell a chosen 3 and 3 from the default.
- A maximum of one item made a Compact panel two rows high, to hold the label
  editor. The panel now fits one and grows only while the editor is open.
- The Alt+1-9 marks went away on narrow rows and at 200% clip size at the default
  width. They shorten to the number now and never go away.
- At a fractional display scale, a panel with item limits could ask for one pixel
  more and one less in turn without end, also with Windows default, and a
  theme's hints could cover a pixel of the last row. The page took the rounding
  of its own height for free space.

The rest already held. A contract test runs the same checks for Windows default
and for every theme in the script, so this can't slip again unnoticed.

## Three fixes from an independent review (2026-12-23)

- A labeled clip hid its text with CSS only. Windows names the row with the
  clip's text for screen readers, so the text was still read out, with every look
  and since labels exist. The mod now wraps Windows' method for that name and
  gives it a stand-in for the text, so the name keeps Windows' "pinned" part and
  the text can't come back with a refresh. Editing the finished name was rejected:
  it means searching the text inside it. The other places were checked in Windows'
  page: position is a separate attribute without text, a text row has no title,
  tooltip or description, and the announcement on focus reads the row's name.
- Applying settings closed an open label editor and lost what was typed. It is
  now kept for that clip. The same test showed that the menu left open after such
  a change still belonged to the previous run of the script, so saving from it
  failed. Its cells are now drawn again. Windows also sets a row's classes again
  with its name, which moved the field and closed the editor; the row is now
  restored before the next frame.
- A clip taller than the list was not scrolled when a key focused it. Its top now
  goes right under the header. A press of a mouse button does not move it.

A second review found the mask of a labeled clip open for a moment whenever
settings were applied: the wrapper around Windows' method went with the old run
of the script and came back with the first pass of the new one.

- The wrapper now stays for the life of the page and asks the latest run. It is
  put on new items before Knockout draws them, so the first list is covered too.
- The same recording test found more of this kind: a label still being saved was
  unknown to the new run until the store answered; rows drawn masked and unloaded
  in the same turn kept the label as their name; and the class that hides the
  text is one Windows overwrites, so an attribute hides it now.
- A clip whose name fails no longer stops the unload halfway.

A third review found the same kind of gap in Clear: the label went at once and came
back when the store failed. One rule replaced the single fixes: a mask comes off
only once the store has confirmed that its label is gone.

- The labels that mask clips now stay on the page while settings are applied, so
  the separate list of unsaved labels and the branches that restored a label are
  gone. After a write that failed or got no answer, the page asks the store.
- A request by the user is always sent. Skipping one that seemed to change nothing
  lost a Clear when an earlier save had reached the store unnoticed.
- A first label whose save got no answer masks its clip until the store says it has
  none; one the store refused goes at once. "Clear all" follows the rule too, because the last rows can
  still be on screen when Windows reports the empty history.
- Windows can draw a clip again before it knows its type. Such a clip was not
  masked for that moment; it is now.
- Unpinning is the exception: labels belong to pinned clips, so the text shows at
  once, as before.

Closing the panel, or scrolling the editor away, still drops a draft that no
settings change has kept.
