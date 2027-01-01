Adds an opt-in **Keep the panel open after pasting** setting to Win+V Panel Tweaks, off by default. Based on `release/winv-1.5.x`, whose mod file matches the released 1.7.0.

Adapted from [Win+V Multi Paste](https://github.com/ramensoftware/windhawk-mods/pull/9565) by [MBdr](https://github.com/iiMBdr) (MIT). The mod source carries their credit and the MIT notice, and the readme credits them.

## What changes

- With the option on, the mod also hooks `SelectClipboardItemAsync`, `RequestCollapse` and `OnTryShow` in `SuggestionUIUndocked.dll`, and `TryHide` in `InputApp.dll`. With it off, none of these are hooked or looked up. Changing the option reloads the mod.
- A collapse request is ignored only if it answers a recent selection, with the same app still in front. Escape, Win, Tab and the right and middle buttons let it through.
- Close on a click outside (on by default inside the option).

## Differences from the original

- **Search box:** the page gives up the search box's text delegation as soon as a clip is chosen, so the paste and the next keys should go to the app.
- **Our own controls:** the page reports the clicks it receives, so clicks on search, Pinned, menus and the label editor do not depend on screen coordinates. The XAML bounds only cover the title row. If the page cannot report (unknown panel page), outside-click close stays off.
- **Unload:** a XAML `DispatcherTimer`, created and stopped on the panel's thread, replaces the window subclass and `KillTimer`.
- **Timing:** one 1 second window replaces the 250 and 650 ms windows. Each collapse request uses up one selection, so the window matters only for a selection that never sends one.
- **No compatibility mode.** Users lose the fallback that sends Win+V to reopen the panel. On a Windows build where ignoring the collapse does not work, or where an item does not paste while the panel stays open, their only choice is to turn the option off.

## Shift+Enter branch

`jayll1303/winv-shift-enter-plain` is not included. Merging it afterwards conflicts only in `tests/winv-panel-script.test.mjs`, where both add tests at the end. It also needs one line: call `releaseSearchForPaste()` in `pasteAsText`, because Shift+Enter from the search box pastes without a click. I have not checked whether Windows' "Paste as Text" goes through the hooked selection method.

## Version

1.8.0, the next after the released 1.7.0. The unreleased theme work (OLED, Paper, Neo Brutalism) was also numbered 1.8.0, so whichever ships second needs 1.9.0.

## Verified

- `tests/run-scaling-tests.ps1`: 888 scaling and preview checks, 0 failed, plus native settings (527), keep-open (27), preview storage (90), title row (72) and preview bridge (19). The run started before two last edits: a reordering of the settings block and a new bridge check.
- After those edits: the bridge test (21 passed), the script tests (29 passed), the keep-open test (27 passed), and a compile with Windhawk 1.7.3's compiler for x86-64, ARM64 and x86 with no warnings (`-Wall -Wextra`).
- New coverage: which collapse requests are ignored, which clicks count as outside, the page's press messages and their token, search delegation released before a paste, and that the real EdgeHTML WebView delivers a first message from a newly added frame.

## Not tested

Nothing was installed or enabled in Windhawk, so no hook has run in the real panel:

- the four new symbol names against this PC's PDBs (they are copied from the original, whose author reports testing on 26H2 build 26300);
- whether the panel stays open and each clip pastes exactly once;
- whether delegation stops early enough for the paste to reach the app;
- whether Alt+number still reaches a panel that was kept open;
- the outside-click close, including title-row clicks at other scale factors, touch, and scrollbar clicks.
- this option running together with Win+V Multi Paste. Both hook the same methods, so use only one of them at a time.

## Live test checklist

Use Notepad with several clips copied. Keep Windhawk's log open.

1. Option off: the panel closes after a paste, as before.
2. Turn it on and press Win+V twice. The log shows `SuggestionUIUndocked.dll hooked, OnTryShow found`.
3. Click three clips, press Enter on one, then Alt+1 and Alt+2. Each pastes once and the panel stays.
4. Search box on: type, press Enter, then type again. Both the paste and the typing reach Notepad. Click the box and search again.
5. After a paste, click Pinned, the search box, a "..." menu, the label editor, a tab, the scrollbar and the title row. The panel stays.
6. Click in Notepad. The panel closes, the click lands, and Win+V opens normally.
7. Esc and the close button close it. Also try Win+V and Win+Alt+V while it is open.
8. Repeat 3, 5 and 6 at 150% scaling, on a second monitor, and with the panel centered and wider.
9. Paste a large image, and paste into Word. The panel stays.
10. While it is held open, disable the mod. TextInputHost does not crash, and the panel behaves as Windows draws it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
