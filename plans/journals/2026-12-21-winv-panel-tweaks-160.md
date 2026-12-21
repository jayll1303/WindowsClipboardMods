---
title: Win+V Panel Tweaks 1.6.0
date: 2026-12-21
summary: "Added a panel position setting, applied the content scale override on the first open, and hid the tab row when only Clipboard is left."
---

# Win+V Panel Tweaks 1.6.0

## What happened

Release preparation moved the Win+V Panel Tweaks mod from the 1.5.0 source to version 1.6.0 on `fix/winv-issue-2-position-scale-tabs` (source PR #11). The change addresses the three requests in issue #2 and does not close it.

## Panel position

The new `panelPosition` setting has two options: `default` (Windows default) and `center` (Center of the screen). With `center`, the mod hooks `IViewPositionAndSizeManager::TrySetPositionAndSize` in InputApp.dll. Inside `ExpressiveSuggestionUIPage::ResetControlSize`, the hook changes the requested `TextInputViewPositionType` from FollowingCaret (11) to CenterScreen (10), so Windows itself places the panel; other requested types are left alone. The hook is optional: if the symbol is missing, the panel keeps the Windows position. With `default` nothing changes.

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
- `tests/README.md` now reports 85 native settings cases and fourteen additional render tests.

A manual check on real Win+V is still needed for where Windows places a centered panel (multi-monitor, mixed DPI, taskbar) and for keyboard navigation with the row hidden.
