---
title: Win+V Panel Tweaks 1.6.0
date: 2026-12-21
summary: "Added a panel position setting, applied the content scale override on the first open, and hid the tab row when only Clipboard is left."
---

# Win+V Panel Tweaks 1.6.0

## What happened

Release preparation moved the Win+V Panel Tweaks mod from the 1.5.0 source to version 1.6.0 on `fix/winv-issue-2-position-scale-tabs` (source PR #11). The change addresses the three requests in issue #2 and does not close it.

## Panel position

The new `panelPosition` setting has two options: `default` (Windows default) and `center` (Center of the screen). The mod always hooks `IViewPositionAndSizeManager::TrySetPositionAndSize` in InputApp.dll, whatever the setting. The hook changes the requested `TextInputViewPositionType` from FollowingCaret (11) to CenterScreen (10) only inside `ExpressiveSuggestionUIPage::ResetControlSize` and only when `panelPosition` is `center`, so Windows itself places the panel; other requested types are left alone. The hook is optional: if the symbol is missing, the panel keeps the Windows position. With `default` nothing changes.

The shell (`ShellViewPositionAndSizeManager` in TextInput.dll) keeps the sent info and caps its width and height by the available size it looks up for the info's position type. It does this in `TrySetPositionAndSize` when the panel is shown, or later in `TryShow` when it is not. The mod used to raise only the limit for the type ResetControlSize looks up (11), so a centered panel wider or taller than Windows' size could be capped by the limit for 10. The hook now records the type it sends, and the limit lookup raises both. Lookups made inside the shell's placement no longer replace the panel's own type.

The raised limit for the sent type applies to every lookup of that type in TextInputHost, not only the panel's map, just as 1.5.0 already did for FollowingCaret (11). This is kept on purpose: besides ResetControlSize and TryShow, the shell's `OnChangeRequestedInternal` (TextInput.dll 0x31870) re-places the panel by calling `TryShow` with the stored type, so limiting the raise to the panel's own calls would let the shell cap a centered panel after a shell-side change. The map object cannot be used to tell the panel apart either, because nothing shows that it stays the same. In TextInput.dll and InputApp.dll (build of 2026-12-21), no call site passes 10 as a constant, and the position-type tables of the keyboard and handwriting size managers do not contain it. The candidate windows ask for 11, 13, 15, 16 and 17. Some call sites take the key from a variable, so another view using CenterScreen cannot be ruled out; if one does, only its maximum size grows while the panel is centered.

## Content scale on the first open

The keep-scale override in the page now applies as soon as the script runs, using the size Windows already reported. Before, it waited for the next size notification. If the page received its size before the script ran, the script rebuilds that size from `referenceDimensions()` and `scalingInfo()`. Turning the override off gives the Windows scale back immediately, without a resize.

## Tab row

When all five hide-tab settings are on, the `.expanded-view-navigation` row is hidden while Clipboard is the selected view. The row gets the `hidden` attribute, which the page's keyboard handler checks to skip elements, plus a `display:none` rule keyed on `data-winv-hidden-row`, so the list moves up and leaves no gap. Win+. still opens Emoji, and the row then shows the Clipboard tab so you can switch back. Settings changes apply live, and disabling the mod restores the row.

## Panel height

Panel height (%) was replaced by Maximum/Minimum visible items in 1.5.0. The mod no longer uses a panel height percentage; set "Maximum visible items" to 0 to keep the Windows height.

## Verification

The change extends three test layers:

- `tests/winv-panel-script.test.mjs` adds cases for hiding and restoring the tab row (live settings change and disable), Win+. on Emoji, search, the pinned view and Alt+1 with the row hidden, and the scale override applied without a new size.
- `tests/scaling.test.js` adds cases for the normal scale on the first open when the page got its size first, scaling changes without a resize, and the tab row removed without a gap using real Windows CSS.
- `tests/scaling-settings.test.cpp` adds cases for the panel position type sent to Windows (center, default, unknown values, outside ResetControlSize, other requested types) and the `hideTabRow` flag.
- `tests/README.md` now reports 144 native settings cases (after 1.6.3) and fourteen additional render tests.

A manual check on real Win+V is still needed for where Windows places a centered panel (multi-monitor, mixed DPI, taskbar) and for keyboard navigation with the row hidden.

## 1.6.1 and 1.6.2: Win+V with Center

What the owner observed on their desktop, in two separate reports:

- With 1.6.0, Center had no effect. The desktop log they attached shows `LoadSettings` reporting `centered 1` after the setting changed while TextInputHost was running, and `TrackPanelWebView` finding the panel's WebView. 1.6.0 logged nothing from the position or size hooks, so this log does not show that those hooks ran on the desktop, and a hook failure there is not ruled out.
- Later they said directly that pressing Win+V now shows nothing at all.

There is no log yet from their machine about whether the position hooks ran or which position types Windows offers.

What disassembly of the installed InputApp.dll and TextInput.dll (TextInput PDB 9D65158C96A4438F97AC4F4BE30D902F, age 1) shows:

- The call path the hooks rely on is there in these DLLs. `ExpressiveSuggestionUIPage::TryShow` calls `ResetControlSize` every time the panel opens, at any width. The hooks are registered at start whatever the setting, and the three InputApp.dll symbol names match the installed PDB. This shows the hooks can attach and run on these DLLs, not that they did on the owner's desktop.
- `ShellViewPositionAndSizeManager::GetPlacement` checks that the available sizes have the sent position type. When they don't, it returns before setting the size and placement, so the panel can't be shown. When they do, it caps the requested width and height by the second of the two sizes in the entry (`[rax+8]` at GetPlacement+0x20C). `ResetControlSize` also uses the second size.
- The available sizes come from the shell. When it sends none, `TryPopulatePositionAndSizeOptions` uses FollowingCaret (11), AboveCaretImmovable (13), RightBottomFloating (8) and CenterBottomDocked (2), without CenterScreen (10).

So the way 1.6.0 can lose the panel is proven by disassembly and by the test harness that stands in for it: it sent CenterScreen without checking that Windows offers it, and the shell drops the placement when the key is missing. That the owner's machine lacks a CenterScreen size, and that this is why their panel didn't show, is a hypothesis until the 1.6.2 log shows it.

1.6.1 sent CenterScreen only when the sizes `ResetControlSize` reads have it, checked through the map's `HasKey` and `Lookup` during that same call, but it checked only the first size. 1.6.2 requires both sizes to be finite and positive; otherwise the panel keeps the caret placement. The log shows which optional hooks were found and each change of placement decision once: `requested center`, or the reason center wasn't requested (HasKey symbol missing, no size lookup in ResetControlSize, no CenterScreen size, HasKey or Lookup failing with its HRESULT, or unusable sizes with both values). Windows still decides where the panel goes, so the log says what was requested.

If the log shows no CenterScreen size, centering needs another approach, such as offering CenterScreen with FollowingCaret's size or moving the window after the shell places it. Both depend on behavior only a real desktop can show.

`tests/scaling-settings.test.cpp` stands in for `ResetControlSize` and the shell's placement with entries holding two sizes. Against 1.6.0 the cases fail with "Wrong panel position type sent to Windows" and "The shell dropped the panel's placement"; against 1.6.1 with "CenterScreen was requested with an unusable size".

## 1.6.3: center with the FollowingCaret size

The owner tested 1.6.2 with Center selected, and Win+V still opened next to the cursor. That is the 1.6.2 fallback: Windows' own sizes for the panel (`TryPopulatePositionAndSizeOptions`) have no CenterScreen entry, so 1.6.2 never requested center. The setting was saved as `center`, with logging enabled. Only the mod's log on that desktop can confirm the reason line, because Windhawk's DbgViewMini held the debug output buffer when it was checked.

1.6.3 takes the first approach listed above. When the sizes have no CenterScreen entry but have a usable FollowingCaret entry, the panel is sent CenterScreen anyway, and the map's `HasKey` and `Lookup`, now both hooked, answer CenterScreen with the FollowingCaret entry. They do this only while the panel's last placement was a borrowed center, so other views and the default placement see the map as Windows built it. The log says `requested center with the FollowingCaret size`, and the first time the shell asks `HasKey` or `Lookup` for CenterScreen it logs that the answer came from FollowingCaret. If neither entry is present, the caret placement is kept.

Disassembly of the installed TextInput.dll (PDB 9D65158C96A4438F97AC4F4BE30D902F, age 1) shows the shell's check goes through the hooked functions. `GetPlacement` (RVA 0xDA778) calls `IMapView::HasKey` (0x16284) at 0xDA965 and returns without placing when it is false; that wrapper calls `__abi_HasKey` (0x162F0), the function the mod hooks. When the key is found, it calls `IMapView::Lookup` (0x18058) at 0xDA97F, which calls `__abi_Lookup` (0x180D0), and takes the cap from the second size at 0xDA984. What only a real desktop can show is where Windows puts a CenterScreen panel and that it opens. If Win+V doesn't open with Center in 1.6.3, the log should show whether `HasKey(CenterScreen) answered with the FollowingCaret size` appeared.

## Release as 1.6.0

The owner confirmed on their desktop that Center opens Win+V in the middle of the screen with 1.6.3, that the content scale stays fixed on the first open with Scale content off, and that the tab row hides when all five tabs are hidden. 1.6.1 to 1.6.3 were never published, so the Windhawk release is numbered 1.6.0 with the 1.6.3 code; only the version line and the mod description ("Resize or center the Win+V panel") changed.
