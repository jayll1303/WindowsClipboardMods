# Clipboard panel tests

Run from the repository root on Windows 11 with Windhawk installed:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tests\run-scaling-tests.ps1
```

No npm packages are required. The runner uses Windhawk's bundled compiler and
Windows' legacy EdgeHTML WebView, the same rendering engine as the Win+V panel.
It reads the clipboard panel's installed `app.appx` for its real CSS, Knockout
and `ViewDimensionsProvider`. These Microsoft assets are not copied into git.
If the package layout changes, extraction fails rather than using fallback CSS.
The runner also builds and runs `preview-storage.test.cpp`,
`preview-bridge.test.cpp` and `title-row.test.cpp`.
`keep-open.test.cpp` covers which collapse requests the keep-open option ignores,
which clicks count as outside the panel and the page's press messages. The hooks
themselves need a live panel. `title-row.test.cpp` also runs the click watch on its
XAML tree with faked keys.

`-Compiler`, `-Package` and `-Source` can override the detected paths. Set
`WINV_TEST_ONLY` to a pattern to run only the preview scenarios whose names
match it, while iterating; the full run leaves it unset and shares the
scenarios among thirteen hidden hosts, four at a time, because one would pass the host's 10-minute
limit. The merged results (`results.json`), the generated HTML fixtures and a
screenshot are saved in a unique directory
under `%LOCALAPPDATA%\Temp\opencode`. The runner closes its own WebView process.
`owned-webview-processes.h` also ends the `Win32WebViewHost.exe` Windows starts for
each test host, which would stay behind, even when a host crashes or is stopped.
It finds it by the window it puts into the test's own window, checks that window,
its process id and the program's name again, and touches no other process.
It never accesses clipboard content, installs hooks, or changes Windhawk state.

Run the standalone script checks with Node.js.

```powershell
node --test tests\winv-panel-script.test.mjs
```

This suite extracts the injected scripts from the production C++ source and
checks EdgeHTML-compatible syntax, clipboard search, keyboard behavior,
settings changes, cleanup, native delegation, and preview editing in a
minimal mock DOM. The default-settings case reads the mod's declared
defaults and checks that Win+V leaves focus and Down to the native list
while quick-paste stays available. Separate cases cover search autofocus
when enabled, focus after unpinning, and multi-digit Alt codes. Tab row
cases hide the row (with the `hidden` attribute the page's keyboard handler
checks) only while Clipboard is the sole tab and the current view, show it
when Win+. selects Emoji, restore it on a live settings change and on
disable, and keep search, the pinned view and Alt+1 working. A size-provider
case checks that the scale override applies without waiting for a new size.
One case per theme hides the tab row, shows it again for Win+. on Emoji,
keeps search and Alt+1 in filtered order, and removes the theme on disable.
The tests use synthetic items and events. They run
without starting EdgeHTML or accessing Windhawk or the live clipboard.

## Preview-label coverage

The same synthetic WebView run also executes `tests/preview.test.js`. It checks
that a pinned row's action menu keeps the native actions and adds icon cells:
one that sets or edits a label (opening a full-width editor that shows the saved
label once, with no HTML selection painted under Windows' native text) and, once a label exists, one that swaps between the label and
the original text and closes the menu; that Clear in the editor, or saving an
empty field, removes the label; that the input has no padding or border of its
own, so Windows' native textbox draws its text where the HTML text would be; that a shown label carries
a tag marker and is clamped to the native three-line text box;
that duplicate text remains independent by Windows history-item ID; that only
pinned text preview rows get the cells; that unpinning or removing an item clears its
label; that transient empty/partial-list reloads preserve labels while exact
Knockout `arrayChange` removals, complete full-list refreshes and authoritative
empty-history messages clean up deleted IDs; that closing/reopening restores
labels from Windhawk's native configuration snapshot; and that unavailable
bindings fail soft and failed native writes keep the editor draft for retry. The fixture
uses synthetic IDs, text and image rows and never calls a clipboard API.

Preview persistence uses the production native `Wh_*Value` path, tested with
in-memory Windhawk API replacements in `preview-storage.test.cpp`. Values are
namespaced by Windows user SID; history IDs are stored inside bounded records,
never used as value names. Native tests exercise reload, account isolation,
capacity, deletion, failure/retry, input validation, JSON escaping, and the
per-injection bridge token: a message without the current token is ignored.

The page sends messages by navigating a hidden iframe to `about:blank#...`;
the tracked WebView cancels it in `FrameNavigationStarting`. The panel's own
document never navigates: a top-level navigation blanked the live panel, which
the synthetic host did not reproduce. This also avoids the HTTPS manifest
permissions required by `ScriptNotify`. The main fixture uses real EdgeHTML
frame navigation and acknowledgement delivery with a synthetic value store. The
separate `preview-bridge.test.cpp` checks Unicode round trips, repeated
messages, malformed-message cancellation, no main-document navigation or
`beforeunload`, and preservation of the document, draft, selection and focus.
No label is put in a network URL.

New regression cases cover failed Save/Clear with successful retry,
missing/stale acknowledgements, avoiding repeated writes for unlabeled rows, and
a page without native label config: labels stay off and send nothing, while the
other tweaks still install. The page never reads or writes `localStorage`.

The installed `ClipboardHistoryDataSource.fetchAsync` reports
`ClipboardHistoryEmpty=2` after an empty native fetch. Its
`ExpandedViewModel.updateViewListBinding` replaces `viewLists` with a
`messageViewModel` whose `resultStatus` is that status; it leaves the old list's
`items` array untouched. `createForMessageViewModel` changes its header to the
generic `category-header-template`, so production checks the retained clipboard
datasource (`7`) together with the empty status (`2`), clearing preview metadata
even for IDs from previous openings. Empty `viewLists`, empty replacement lists,
disabled-history messages and unrelated
message views preserve metadata. The runner extracts the installed transition
method and message factory and verifies this replacement with synthetic
dependencies and no array deletion. It fails visibly if the expected methods or
enum values change.

Installed `ExpandedViewModel.updateViewListBindingWithoutLayoutManager` also
replaces `viewLists` when `getDiff` returns `DiffNotSupported=3`, without changing
the old list's `items` array or emitting its `arrayChange` records. Full-list
cleanup reconciles cached and stored preview IDs only against one complete,
nonempty clipboard list with its clipboard header and no message view. Binding
must be neither deferred nor incremental, the view must not be a category or
truncated result, and `items` must match `itemsToBind` in length and IDs.
Transient empty and partial snapshots preserve metadata. A complete snapshot
clears only absent IDs and closes a deleted item's editor, retaining surviving
labels and unrelated storage. The runner extracts this installed method and the
fixture checks that replacement occurs without an old-array notification.

Installed `ExpandedViewListViewModel.getDiff` treats
`isPinUnpinInProgress` as a modified item even while `isPinned` stays true.
`applyDiff` calls the clipboard item's `replaceWith` and then
`notifyReplacementInArrayToSubscribers`, which emits paired deleted/added records
for that same retained object. Cleanup therefore verifies that the deleted ID
is absent from the current `list.items()` before erasing metadata or closing an
editor. The runner extracts/reuses these native methods and the notification
helper. Tests cover a pending unpin followed by rejection, same-ID object
replacement, actual removal, and an update that successfully unpins the item.
The installed-style `template`/`foreach`/`afterRender` binding is exercised too:
Knockout recreates the row, and the existing editor/input is immediately moved
to the retained ID's new row. Its draft, focused control, native delegation and button handlers
survive. Geometry checks still close it if the replacement physically moves it.

A same-ID new object can have its own `previewType` observable starting at
`PartiallyInitialized=0`. Both array and full-list replacement keep the same
editor/input, draft, focused control and native delegation through that state.
On `Text=2`, the final type and native rectangle are checked again; the retained
draft can still be saved. A final nontext type (`NoPreview=1` or `Image=3`), or
unpinning, clears metadata and closes the editor. A moved final text row closes
the editor and releases delegation while preserving the saved label.

The host awaits the preview suite's promise with a 600-second bound (individual
navigation/script operations retain their 30-second bound) and always
closes its own WebView. Scenarios yield through real timer/observer turns between
opening, typing, saving, deleting and unpinning, and check for idle mutation
loops. Native floating layout and menu-open markup reproduce the displaced
content pane; geometry and hit tests check that the editor input and all buttons
remain visible. Disable checks cover the restored native count and menu width.

The runner extracts the full installed `DelegationModel` and document
`KeyboardEventHandler`. Synthetic native bridges deliver
`InputDelegationKeyNotified`, `DelegationTextBoxTextChanged`, delegation state,
edit-buffer focus and composition notifications to their actual callbacks.
Supported-host typing checks use those notifications to update the editor;
they do not assign its input value. A control check reproduces the native
`UnhandledKeyboardInput` collapse before delegation is established.

The runner also extracts Windows' `CustomClickableAttribute` and
`isElementValidFocusTarget` predicate. Custom menu cells, the editor input and
editor buttons must pass that real predicate; plain `tabindex` is insufficient.
Opening a menu shows the icon cells without creating a textbox or requesting
text delegation. Clicking the set/edit cell opens a full-card editor, Enter
saves, and Escape restores the saved value. Native actions in that card are hidden only while
editing and return on save/cancel. Clicking a native action in another card cancels
the draft and releases delegation before native focus/click handling continues.
Save and Cancel reuse the clipboard's accent, neutral button, stroke and text
tokens. Four dark/light cases at 180/410 pixels check the full-width input,
hidden/restored native actions, theme colors, rounded buttons and hit areas.
The native delegated HTML text remains transparent so the styled field cannot
paint a second copy of the native textbox's text.

The editor follows `SearchViewModel`'s contract:
`startDelegationAsync({htmlTextBinding, htmlTextBox}, 7)` with
`DelegationEvent.TextBoxFocusChange=7`. The installed expected-state computed
also requires `isSearchBoxVisible`; the editor temporarily borrows that gate.
The native path configures/opens the delegation text box, calls
`startInputDelegation`, acknowledges state/focus, and enters
`HandlingForDelegationTextBox=2` instead of `HandlingForHtmlOperation=3`.
Save, Cancel, Escape, unpin, deletion, DOM removal, hide, disable and reinstall
stop delegation and restore the previous gate/target and keyboard state. Cleanup
waits are bounded, and unsupported APIs fail soft. Tests also check restoration
of a previous active text target without changing its text.

Native delegation caches `textBoxPositionAndSize` during configuration; its
resize/text-scale handlers do not track list scrolling or Pinned filtering.
While an editor is open, captured document/window scroll events and animation
frames compare `getTextBoxPositionAndSize()` with that native cache. The panel
pass also checks after filtering. A moved editor closes and cancels its unsaved
draft while preserving the saved label and restoring any prior native target.
It does not reconfigure from the hidden HTML text. Every teardown removes the
scroll listeners and cancels the frame callback.

Movement tests scroll actual ancestors and the document, and toggle Pinned with
an unpinned row before the editor. They compare the synthetic native bridge's
configured rectangle with the HTML input and verify the stale box closes.
Stable typing/focus and unrelated scrolling keep the editor open. Native color
conversion uses actual canvas colors, so configuring transparent text cannot
silently pass. Listener/frame tracking covers all ten teardown paths.

Native key notifications synthesize untrusted DOM events. The editor explicitly
wraps Tab/Shift+Tab among its own controls and activates the focused button on
Enter; tests supply no missing browser click or focus default. Escape keyup is
consumed even after the editor closes so the document handler cannot collapse
the panel. Native and DOM composition checks preserve IME handling.

Like Windows, the open menu pushes the content left and leaves its strip with
the "..." button visible, so the menu can be closed again. The strip width is
measured from the content's own action column. Cells share the remaining width
and wrap onto another row only when they would be too narrow to hit; the row
grows only while a custom menu is open. The geometry matrix checks the "..."
button, every native cell, its text, both custom actions and every editor
control for visible hit rectangles at panel widths
180/327/540, item scales 50/75/100/150/200%, and 2/3/4 native actions. The two
action case includes Paste as Text and Delete with sync unavailable.
Every combination also verifies that native separators are hidden rather than
occupying grid tracks. Four additional icon-only cases cover two/four native
actions at 100/200% item scale without synthetic native text labels. They check
that action hit areas fill the card height (per wrapped row) instead of
collapsing into a thin top strip, and that "..." stays visible.

Preview labels are display metadata only. They mask the row's visual preview;
they do not encrypt or protect clipboard content from Windows or other
applications that can access clipboard history. Selecting or pasting remains
the native operation on the original history item.

## Coverage

- 527 native settings cases include the production C++ source with in-memory
  settings. They check input limits/defaults, visible item and text line
  limits, `scaleContent` to `keepScale` mapping (panel width or fitted items),
  independence of panel width and item size, the tab row flag, and the panel
  position type sent to Windows (only "center" turns the default caret
  placement into the centered one, only from `ResetControlSize`, and only
  when Windows offers a CenterScreen size). 26 of them stand in for
  `ResetControlSize` and the shell's placement, which drops the panel when it
  has no size for the sent type. With the fallback sizes TextInput.dll uses
  (no CenterScreen), with CenterScreen offered, and with a zero CenterScreen
  size, at 100% and 200% width, placed at once or when next shown, they check
  that the panel always opens at a size inside the work area, is centered only
  when CenterScreen is offered, keeps a wider size, and leaves the limit of
  other position types as Windows set it. 111 compare every setting off its
  default with each theme and with Windows default: apart from the theme's name
  the page and the panel get the same. Two of them turn centering on while
  the mod runs. 30 more give CenterScreen an unusable size (one of its two
  sizes zero, negative, NaN or infinite, or both), make HasKey or Lookup fail,
  or leave out the HasKey symbol, and check that the panel keeps the caret
  placement inside the work area and that the log gives the matching reason.
  Seventeen more check the theme setting: the three themes are offered; Windows
  default, an empty value, the seven presets left out of this release and
  invalid values leave the page configuration exactly as without a theme;
  a theme adds only its name and keeps width, item and line limits, position
  and the tab row flag; and a fitted height keeps the 32-DIP title row, also
  while a theme hides it. Four more open each theme's panel at 200% width,
  centered, with fitted items and the title row hidden, placed at once or
  later: it stays centered and wide and keeps the fitted height. Four more
  release a WebView that went away and forget its title row state and theme
  color, on the panel thread and on another one, also when its elements are
  gone, so a new WebView's title row is found again.
  The resulting production configurations feed the browser tests.
- 120 render combinations cover six panels (width, maximum visible items and
  the rendered height), panel scaling on/off, collapsed-view heights of 0 and
  24, and item sizes of 50/75/100/150/200%.
- Fourteen additional render tests check the native baseline, repeat
  installs, live changes to either setting, fitted heights with scaling on and
  off, width-only changes, newly rendered rows, resetting to 100%, disabling
  the mod, the normal scale on the first open when the page got its size
  before the script, scaling changes without a new panel size, and removing
  the tab row without a gap when only Clipboard is left. Two more per theme
  repeat the scale rules (default, wider, fitted and tall panels with and
  without content scaling, including a live change) and the gapless tab row
  removal under it.
- The asynchronous preview scenarios. 26 for Windows default and for each theme
  hold the settings contract, and many more are theme cases
  (see [Clipboard themes](#clipboard-themes)), one checks that Windows default
  gives the panel back to Windows' height once item fitting is off; the others
  retain the original 19 label,
  persistence, cleanup and failure-handling cases; add 16 native delegation,
  keyboard, composition and teardown cases; cover 45 menu/editor geometry
  combinations; add nine native rectangle/replacement regressions; and add 12
  full-list refresh/partial initialization regressions (one full replacement,
  five partial snapshots, two initialization paths and four final outcomes),
  plus four icon-only menu layout regressions, four menu-cell/native-focus
  regressions, four full-width editor/theme cases, and three set/edit/remove
  flow cases (single-painted Edit text, empty Save, show original), plus Clear in the
  editor by click and by keyboard, native persistence regression
  scenarios, one labels-off case for an unknown page, and one bulk empty-and-refill of the same items array
  that must keep labels. Five clipboard search cases check Escape in the
  search box and results, delayed preview text, Escape after Ctrl+F, and
  quick-paste when filtering, hiding the panel or editing a label.
- Assertions measure card dimensions, rendered glyphs, line spacing and action
  button height. They also check that item scaling leaves card width, the
  header and emoji unchanged. Text is synthetic.

EdgeHTML can return inherited defaults from `getComputedStyle().fontSize` for
`calc(var(...))` while rendering correctly. Tests therefore use text ranges to
measure rendered glyphs and line spacing. The fixture baseline is checked
against fixed-pixel text rendered in the same element context.

For pseudo-elements, EdgeHTML reports scaled lengths as `calc(3px)` and the
parent's font family. The theme cases parse the number out of the length and
read the theme's stylesheet to check fonts.

## Expected interaction

`Clipboard item size` is a multiplier on the existing panel content scale:

| Scale content with the panel | Clipboard item size | Expected behavior |
| --- | --- | --- |
| Off | 100% | Resizing the panel keeps clipboard items at their normal size. |
| Off | 75% | Items remain at 75% of normal size when the panel is resized. |
| On | 100% | Items follow Windows' panel content scale. |
| On | 75% | Items use 75% of Windows' panel content scale. |

The card width follows the panel width in all cases. A fitted panel height
never drives the content scale; with scaling on, the scale follows width. For
the Windows height, the native 32-DIP title row and collapsed area are excluded
before computing that scale.

These tests exercise production settings/script, native storage logic with fake
Windhawk values, and real EdgeHTML layout/navigation on synthetic DOM. They do
not verify the live XAML panel's bridge origin or Windhawk storage permissions,
inject into TextInputHost, test native panel hooks or where Windows actually
places a centered panel (multi-monitor, mixed DPI, taskbar),
exercise actual paste/delete operations, or test private browser clipboard
history. Those behaviors still require live Windhawk testing.

## Clipboard themes

**The settings contract.** A theme changes only the look, so 26 scenarios run
once for Windows default and once for every entry the script has in `presets`;
a new theme is covered without being listed. Expected values come from what a
setting promises. They check:

- the asked height and the whole clips the page then shows for minimum and
  maximum items from 1 to 20, fewer clips than the minimum, 100% to 200% clip
  size, search and the hidden tab row, that the height stands still at 1.25x,
  1.5x and 1.75x display scale, and that 0 asks for no height;
- row height and shown lines for ten pairs of text line limits, 3 and 3 included,
  at 100% and 150%, for short, wrapping and multi-line texts, links, commands, a
  path, a color, short and long labels, images and files. No line may be cut in
  half, and automatic limits give the theme's own row;
- the text of a selected clip stands clear of its "..." and Pin buttons at automatic
  limits and at 1 and 1, at 100% and 150%, with and without Alt labels, for every
  type of clip and for labels, also while a button has the focus. The text does not
  move, the clip keeps its height, and what does not fit ends with an ellipsis;
- item limits and text line limits together, with rows of mixed height;
- clip size and panel scale: rows scale, their width and the header do not;
- the quick-paste marks on the first nine visible clips at 16 widths and sizes,
  and none with the setting off;
- the Pinned button, the pinned shortcut, the search box and its keys;
- each hidden tab alone and all five;
- settings changed while the panel is open against a fresh start;
- a panel of one clip that grows only while the label editor is open;
- the name of a masked clip. The fixture binds rows as Windows does and runs
  Windows' own `getAriaLabel`, taken from the installed package. The clip's text
  may be in no name, description, title, tooltip or shown text, nor in anything
  announced on focus: after a refresh, a new list, removal, a new label and a
  settings change. "Show original", removing the label, unpinning and unloading
  give back exactly the name Windows builds;
- Clear all by mouse, Enter and Space, its place after Pinned with Tab, the focus
  after it, that pinned clips stay, and that it is away in the Pinned view, when
  Windows takes it and with an empty history;
- that switching "Show original" off hides the text before the script's next line runs;
- that no `aria-label` with the text of a labeled clip is ever written, and no
  frame shows it. The scenarios record every `setAttribute` as it happens, since
  an observer only sees the last name. They apply settings and themes in the same
  turn as refreshed rows, emptied and new lists, clips whose type Windows does not
  know yet and items of another class, 40
  times in a row, while a label is saved or removed, and unload during a refresh;
- that the mask of a clip comes off only once the store has confirmed that its
  label is gone. A table runs save, clear, clear all, save then clear and clear
  then save against a store that answers, fails, never gets the write or stores it
  without an answer, each without a re-apply, with one before the answer, and with
  the new run's first question held back. Names and shown text are recorded as
  they are written; the last request wins, and the next run shows what is stored;
- that unloading goes on when Windows' method fails for some of the clips;
- an open label editor while Windows refreshes its row;
- the draft of a label over changes of settings and theme, also while a save is
  under way (lost, stored, stored late), for its own clip only, until Save,
  Cancel, Escape, a click elsewhere, or the clip is gone.

Not part of the contract, because Windows default leaves scrolling to Windows:
for each theme, a clip taller than the list shows its top right under the header
when Up, Down, Page Up, Page Down, Home or End focuses it, with search on and
off, one and three items, and 100% and 150% clip size.

The settings contract also runs for OLED, Paper and Neo Brutalism. In a grid it
expects clips side by side to be as high as the higher one and missing clips to
take whole lines. The `Grid, ` cases run for every theme with a `grid`:

- Left, Right, Up, Down, Home, End, Page Up, Page Down and Enter go to the clip
  that stands there and keep it in view, with and without search, Pinned, a
  maximum, a larger clip size, one column and a right-to-left page. The key and
  scroll handlers are Windows' own, taken from the installed page.
- Deleting clips one by one focuses the clip that took the place, in view, with
  the panel fitted and the wide card in its place.
- Text, Alt label and actions of each type of card stay clear of each other at
  50% to 200% clip size and 180 to 540 px width.

The `Motion, ` cases run for every theme with Windows' animation effects on and
off. They bind Windows' own animation manager, taken from the installed page, and
sample positions in every frame while its animations run:

- A clip and its parts stand still while its menu opens and closes, by mouse and
  by keyboard, and while another clip's menu takes over. The menu stays within a
  few pixels of its place and inside the panel, and the focus returns to the clip.
  First and last clip, both columns, and a right-to-left page.
- After a deletion the other clips move once, to where they then stand, and
  Windows' animation ends in time although search hides some clips.
- Three clips deleted 150, 350, 540 and 700 ms apart go without Windows' two-second
  wait, at the two short gaps also while search hides some. The right clips go, the
  next one has the focus, and the others stand where they stay.
- Pinned clips move straight to their places when Clear all takes the others, also
  right after a deletion.
- In Windows default a clip still slides aside for its menu, as Windows does it.

The native settings cases follow the text line limits through what Windhawk can
have stored: a new install, an old 3 and 3, an old custom pair, that pair followed
by a number and by 0 and 0 again, one automatic value, half and invalid pairs, old
values dropped by a YAML edit, and a storage that fails.

Every theme takes the same examples of ordinary text, file names, commands and
links for what they are.

All six themes run on one engine. The EdgeHTML theme cases use synthetic items
and Windows' installed CSS. `eachTheme` runs a case for each theme and `eachList`,
for the cases about one-line rows, for each theme but the two with cards, which
have the `Grid, ` cases instead. `LOOKS` holds the sizes, colors and texts that
differ. The two long sweeps below run in full for Command and, to keep the suite
short, over half of the combinations for the others: the half that still pairs every value with every pair of the others. Set
`WINV_TEST_FULL` to run all of them, as before a release. "Command" below
stands for any theme, except for the concept's details:

- Compact draws its concept's details: the rule under the tabs, the shorter
  search placeholder (Windows default gets its own back), no key hints, its
  type icons, the eyedropper in the clip's color, the type icon for a named
  image and a thumbnail in its place for an unnamed one, unboxed Alt labels, a
  bar on the selected row only, and nine rows within 312 px of header and list.
- Compact is light while Windows is dark. Every color variable Windows' installed
  CSS uses is set to a marker color; none may show in the panel, in parts of
  Windows' other tabs, or in any frame while the panel opens, changes tabs and
  closes. Text there has a contrast of at least 4.5:1, also the text Windows
  writes in the search and label fields. With Windows light every color is the
  same. Command, Windows default and an unload give the variables back.
- Terminal draws its concept's details: the double frame at 4 and 8 px, the
  type codes, brackets on the open tab, its key hints, unboxed Alt labels and
  the inverted row.
- Native, Command, Compact and Terminal, switched in every order while the panel is
  open, each look the same as the first time, without leftovers.

- Command draws one-line rows of the same height under the search bar and
  tabs, with the right type per row (labeled pin, text, hex swatch, link,
  command, email), the Alt chips and the key hints; a label masks the original.
  Disabling the mod removes every theme class, attribute, style and element
  and gives the native row its size back.
- Windows default and unknown theme names (left-out presets, wrong case,
  empty, markup) leave the native panel's geometry and colors unchanged, also
  after switching from Command back to Windows default.
- With search off the tabs and menu share one row and Alt+2 pastes the second
  row; with search on, typing filters, the chips renumber, Alt+1 pastes the
  first filtered row, and the first Escape clears the filter without closing.
- Item size still scales the rows; the Pinned tab filters, the chips follow
  it, Alt+1 pastes the pinned row; the label editor opens in the clip menu
  and the label keeps masking the original after it closes; All shows
  everything again.
- A clip's menu floats beside the row without moving rows or shortcut
  numbers, arrow keys stay inside it, Escape closes it without closing the
  panel, right-click opens it, a click elsewhere closes it, and disable
  unthemes an open menu.
- With Maximum visible items 3 and Minimum visible items 5, the fitted height
  covers three Command rows, two missing rows measured as Command rows (not
  Windows cards), the key hints and the title row.
- With text line limits set, 3 and 3 included, the text, label, thumbnail, "..."
  and Pin of every row are centered on it, and a long label and a long link
  wrap inside their rows. Without item limits, a clip too long for the
  panel stays in view under a short one.
- Inside Windows' list wrappers, the rows' left and right edges line up with
  the search field and the tabs at 280, 360 and 540 px and at 1x and 1.5x
  scale, inset by the scaled margin on both sides.
- The concept's details are drawn: the active tab's accent underline, the pin
  glyph beside Pinned, the search field over the whole width of the header with
  a rule under it, the accent bar on the selected row only, a filled pin right
  after the name of a pinned clip (labeled or not), and the tag, `</>` and
  lines marks. The theme's CSS has no negated `calc()`, which EdgeHTML drops.
- With 30 clips, no row is cut by the key hints: they start where the last
  whole row ends, grow by less than one row, and the list can scroll its last
  row clear of them. Disable removes the inline sizing.
- With 30 clips, a row focused under the key hints or the sticky header, as
  Windows' Up and Down focus it, is scrolled clear of both.
- Without search, the header is a tab bar on a rule, and Windows' scrollbar
  runs beside the rows between the header and the key hints, inside the panel
  edge. Disable removes both.
- With the hidden tab row, Minimum visible items 5, a 1.5x panel scale and
  150% clip size, the fitted height reserves the missing rows at the scaled
  Command row height and the scaled key hints, also after a live clip size
  change.
- Search inside the Pinned view shows and numbers only matching pinned clips,
  Alt+2 pastes the second match, and Escape clears the search but keeps
  Pinned.
- Search finds a labeled clip by its label and by its masked original without
  showing the original, and Alt+1 pastes the clip. The label editor opened from
  a filtered list takes typing and the first Escape, blocks Alt+1, and leaves
  the search as it was.
- Switching between Windows default and Command while the panel is open, with
  search, a Pinned view, a label, clip size, item limits and hidden tabs set,
  keeps the filter, the Pinned view, the numbers and the mask, refits the panel
  for each, gives the native row and fitted height back exactly, and does not
  duplicate theme elements.
- Image and no-preview clips are rows of the same height with the thumbnail
  inside the row.
- The label menu under Command shows the original, brings the label back,
  saves a new label and clears it without pasting.
- The clip menu's Pin and Unpin use Windows' own action, and Delete reaches
  Windows' action, without pasting.
- Opening the panel (the production open script) clears the search, opens Pinned for the pinned shortcut and All for Win+V, and
  focuses search.
- Command follows Windows' light and dark mode, also when it changes between
  two opens, fades in only while Windows' animations are on, has high contrast
  colors, and ignores options an earlier build saved.
- In a panel fitted to one labeled clip (150 px of list), the clip menu
  and the label editor stay inside the panel on
  both axes and scroll; arrow keys reach Delete and keep it in
  view, and every action is on top at its center.
- The same two popups keep every control inside the panel and on top at its
  center over 64 combinations: panel width 50% and 100%, clip size 50%, 100%,
  150% and 200%, a panel fitted to one clip and the default height, search on
  and off, and the first and last clip of a scrolled list. The run also notes
  rows whose text gets too narrow in the samples of results.json.
- Over 96 cases (panel width 180 and 360 px, clip size 50%, 100%, 150% and
  200%, a panel fitted to one clip, 150 px and the default height, search on
  and off, first and last clip), the label editor keeps its draft and its
  field stays in view while Tab goes through Clear, Save and Cancel and back
  and while the popup and its buttons scroll to both ends; a wheel over the
  field does not reach the list; Save, Cancel and Clear, each in a third of
  the cases, are on top and store the draft, keep the label or clear it.
  Escape, hiding the panel and a history without the clip still close the
  editor without saving the draft.
- When saving a label fails (at 360x150 and 180x198 px at 100%, and 180x198
  and 360x368 px at 200% clip size, first and last clip, after Tab and a
  scroll of the buttons), the editor, its draft and the field's position stay,
  the message shows, the buttons' area still holds Save, and pressing Save
  again after several frames stores the draft.
- Rows stay hidden behind the header and the key hints from edge to edge as the
  list scrolls, with search on and off, light and dark, at several widths and
  scales. The row Page Up or Page Down selects ends clear of both. Alt labels
  stay on the first nine clips.
- After the arrow keys reach Delete in a scrolling clip menu, a scroll back to
  the top stays through placement passes, and the next arrow key shows the
  item it focuses.
- In a 180 px panel (50%) at clip sizes 50%, 100%, 150% and 200%, a text, a
  pinned and an image clip keep at least four times the font size of text
  (three at 200%, where a pinned clip's 148 px row cannot hold more), and at
  least twice the font size beside the ... and Pin of a focused clip, which
  stay on top inside the row. Widening the panel or switching to Windows
  default drops the steps. The Alt chips shorten to their number, clear of the
  text and the actions, also right to left, and Alt+2 pastes the second clip. At 360 px and 50% and 100% the padding, chips, thumbnail and
  action positions are unchanged.
- Clip details are read only for image and no-preview clips without a label:
  a labeled clip is never read, a result that arrives after the clip got a
  label or after disable is dropped, and a clip that leaves the history is
  forgotten, even when search hides every row while the lookup is pending.
  A clip search hides is not read, neither when the lookup returns nor when a
  result arrives after the filter hid it, and it is read once search clears.
- Windows' tabs stay in the theme's colors, hidden tabs stay hidden, and the
  hidden tab row stays hidden under the theme.
- When Windows rebuilds the list, no frame shows a native row: after a slow
  load, reopening before the first list came, and in the Pinned view. A row
  the theme can't read does not keep the page busy. Clip details stay for
  clips that are still there.
- An empty history, and a list that never comes within three seconds while the
  panel is open, take the key hints away; the next list brings the theme back
  in its first frame. A panel closed while loading keeps the theme and is ready
  at the next open.
- Another theme, Windows default or an unload while the list loads leaves
  nothing behind, and nothing runs later.
- Emoji takes the theme's header and key hints away and back again; the tabs
  don't move and Emoji's list starts at Windows' own height.
- High contrast, with its rules applied as if it were on, uses Windows' colors,
  doesn't paint the title row and hides Terminal's frame. Turned on between two
  opens it gives the title row back, and turned off the theme returns. Without Windows'
  animations nothing is animated.
- Windows default draws a rebuilt list from its timer only, as in 1.6.0, and
  sends no title.
- Clear all stands at the end of the tabs, on their line, at 180 to 540 px width and
  1x to 2x scale, with and without search and the Pinned button, right to left, and
  with a long text of another language. It never touches a tab, shows its whole text or
  the icon, and keeps its name. Nothing moves when it goes, comes back or hides in the
  Pinned view.

`title-row.test.cpp` builds the panel's title row from real XAML elements in a
hidden window and runs the production title code on them: each theme's title
with its texts, colors and insets, Terminal's frame, reopening, elements XAML
created again, and an exact restore on a theme change, Windows default and
unload, and that high contrast gets the row's colors back. Windows' close button
keeps its place, takes the pointer and is drawn for a light or dark row, and the
shortcut ends before it. The WebView's
background under the light themes is checked on a stand-in, because a WebView does not
work in that window. A second panel on another XAML thread checks that the first
panel's elements keep every reference there, because only their own thread may
release them, and that the new panel's row is themed and given back. It never shows a window or takes focus. With a file name as its first
argument it draws the row into that file instead.

The native storage suite checks that theme options an earlier build saved are
neither passed to the page nor changed.

To compare a theme with its concept image, render it at the panel's default
size:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tests\run-scaling-tests.ps1 -Gallery command,command+menu,command:light
```

`theme-gallery.js` uses Windows' installed CSS, the production script and
synthetic clips, so its pictures are test renders, not screenshots of the live
panel. Add `:light` for light Windows tokens, `+menu` to open the labeled clip's menu or `+edit` for its
label editor. `@50` sets Panel width in percent and `*200` Clipboard item size,
in that order, e.g. `command@50*200`. `-GalleryOut` chooses the output folder. Low-contrast text is
printed as `LOW CONTRAST`.

`-Owner new` replays the owner's panel instead: Windows' own page structure,
size provider and CSS variables, the configuration from the owner's log
(search off, GIF, Kaomoji and Symbols hidden, five items) at 1.25 scale. The
host resizes the WebView the way the panel does: the requested height minus
the 32 DIP title row. It opens the panel twice, with the clipboard view out
of the DOM between opens, prints each open's requested heights, the fit and
the layout, and frames the WebView with the title row in the color the page
sent, next to the theme's concept. The title row is drawn by the production
code on real XAML elements. `-OwnerTheme compact`, `terminal`, `oled`, `paper` or `neo`
picks the theme; `-OwnerSetup default` or `search` replays the default settings, without and
with search; `-OwnerWidth`, `-OwnerItemScale`, `-OwnerLight` and
`-OwnerLongClips` change one thing each. `-Owner old -Source <file>`
replays an earlier release, which took the title row out of the request and
whose WebView kept its height, centered with a strip above and below. The
frame is a model of Windows' XAML, built from the owner's measurements;
Windows' own XAML does not run here.

These tests do not run in the live panel: the title row's paint, the XAML
sizes the layout log reports and the theme's colors over the real host need a
live check. The owner checked the look of the three themes and the opening in
the live panel with their own setup (about 1.25 display scale, search off,
hidden tabs, five items) and found them good; other setups are covered by
these tests only.
