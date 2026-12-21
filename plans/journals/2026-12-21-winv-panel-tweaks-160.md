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
- `tests/README.md` now reports 89 native settings cases and fourteen additional render tests.

A manual check on real Win+V is still needed for where Windows places a centered panel (multi-monitor, mixed DPI, taskbar) and for keyboard navigation with the row hidden.
