Adds an opt-in **Keep the panel open after pasting** setting to Win+V Panel Tweaks, off by default. Based on `release/winv-1.5.x`, whose mod file matches the released 1.7.0.

Adapted from [Win+V Multi Paste](https://github.com/ramensoftware/windhawk-mods/pull/9565) by [MBdr](https://github.com/iiMBdr) (MIT). The mod source carries their credit and the MIT notice, and the readme credits them.

## What changes

- With the option on, the mod also hooks `SelectClipboardItemAsync`, `RequestCollapse` and `OnTryShow` in `SuggestionUIUndocked.dll`, and `TryHide` in `InputApp.dll`. With it off, none of these are hooked or looked up. Changing the option reloads the mod.
- A collapse request is ignored only if it answers a recent selection, with the same app still in front. Escape, Win, Tab and the right and middle buttons let it through.
- Close on a click outside (on by default inside the option).

## Differences from the original

- **Search box:** the page gives up the search box's text delegation as soon as a clip is chosen, including "Paste as Text" in its menu, so the paste and the next keys should go to the app. A row's pin, delete, menu and label controls leave the search box alone.
- **Clicks outside:** no screen coordinates are used. The page reports the presses it receives and a XAML handler on the panel's root reports the rest, the title row included. A click that neither reports closes the panel. If the page cannot report (unknown panel page) or there is no XAML root, outside-click close stays off.
- **Unload:** a XAML `DispatcherTimer`, created and stopped on the panel's thread, replaces the window subclass and `KillTimer`.
- **Timing:** one 1 second window replaces the 250 and 650 ms windows. Each collapse request uses up one selection, so the window matters only for a selection that never sends one.
- **No compatibility mode.** Users lose the fallback that sends Win+V to reopen the panel. On a Windows build where ignoring the collapse does not work, or where an item does not paste while the panel stays open, their only choice is to turn the option off.

## Shift+Enter branch

`jayll1303/winv-shift-enter-plain` is not included. Merging it afterwards conflicts only in `tests/winv-panel-script.test.mjs`, where both add tests at the end. It also needs one line: call `releaseSearchForPaste()` in `pasteAsText`, because Shift+Enter from the search box pastes without a click. I have not checked whether Windows' "Paste as Text" goes through the hooked selection method.

## Version

1.8.0, the next after the released 1.7.0. The unreleased theme work (OLED, Paper, Neo Brutalism) was also numbered 1.8.0, so whichever ships second needs 1.9.0.

## Verified

- `tests/run-scaling-tests.ps1` on the final code: 888 scaling and preview checks, 0 failed, plus native settings (527), keep-open (28), preview storage (90), title row (78) and preview bridge (21). The script tests pass (30).
- A compile with Windhawk 1.7.3's compiler for x86-64, ARM64 and x86 with no warnings (`-Wall -Wextra`).
- The title-row test runs the click watch on its XAML tree with faked keys: Escape leaves it running, a passed collapse ends it, and presses are watched on the title row. Reverting any of the three fixes fails it. The new row-control script test fails against the earlier page script.

## Not tested

Nothing was installed or enabled in Windhawk, so no hook has run in the real panel:

- the four new symbol names against this PC's PDBs (they are copied from the original, whose author reports testing on 26H2 build 26300);
- whether the panel stays open and each clip pastes exactly once;
- whether delegation stops early enough for the paste to reach the app;
- whether Alt+number still reaches a panel that was kept open;
- whether XAML raises a press for the title row in the real panel (the tests check only where the handler sits, as XAML offers no way to raise a press);
- whether the page reports scrollbar clicks and touch pans;
- a touchpad tap shorter than the 25 ms sampling can be missed, so that click leaves the panel open. This is not fixed;
- this option running together with Win+V Multi Paste. Both hook the same methods, so use only one of them at a time.

## Live test checklist

Use Notepad with several clips copied. Keep Windhawk's log open.

1. Option off: the panel closes after a paste, as before.
2. Turn it on and press Win+V twice. The log shows `SuggestionUIUndocked.dll hooked, OnTryShow found`.
3. Click three clips, press Enter on one, then Alt+1 and Alt+2. Each pastes once, the panel stays, and the log shows "Kept the panel open after a paste".
4. Search box on: type, press Enter, then type again. Both the paste and the typing reach Notepad. Click the box and search again.
5. Search box on: open a row's "..." menu, then pin or delete, then type. The typing stays in the search box. "Paste as Text" from the menu reaches Notepad.
6. After a paste, click and drag the title row. The panel stays and the log shows "Press on the panel". If it closes, turn **Close on a click outside** off and report it.
7. After a paste, click Pinned, the search box, a "..." menu, the label editor and a tab, drag the scrollbar, and pan the list by touch if you can. The panel stays.
8. Click in Notepad. The panel closes, the click lands, and Win+V opens normally.
9. Paste, type a search query, press Esc (the query clears and the panel stays), then click in Notepad. The panel closes. Do the same after discarding a label edit with Esc.
10. With nothing in the search box, Esc closes the panel, and so does the close button. Also try Win+V and Win+Alt+V while it is open.
11. With the label editor open, click another clip. The text lands in Notepad.
12. Turn off Pinned button, search box, quick paste and custom text lines, then repeat 3 (clicks and Enter) and 8.
13. Repeat 3, 6, 7 and 8 at 150% scaling, on a second monitor, and with the panel centered and wider.
14. Paste a large image, and paste into Word. The panel stays.
15. While it is held open, disable the mod. TextInputHost does not crash, and the panel behaves as Windows draws it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
