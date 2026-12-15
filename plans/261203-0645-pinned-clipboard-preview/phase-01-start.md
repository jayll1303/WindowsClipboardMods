---
phase: 1
title: "Preview Behavior"
status: completed
priority: P2
effort: ""
dependencies: []
---

# Phase 1: Preview Behavior

## Overview

Implement an editable, per-history-item display preview for pinned text entries
without changing the native clipboard item or paste path.

## Requirements

- [x] Preview metadata is keyed to the Windows history item ID, never to a guess from its truncated text.
- [x] Pinned entries show their label; unpinned entries show the original text; unpin/delete clears the label, including the installed final-item message transition.
- [x] The full clipboard value is not persisted by the mod, and selecting/pasting still uses the native item ID (source inspection and synthetic callback; live paste remains unverified).

## Implementation Steps

1. Inspect the page view-model and row/action template exposed by the installed Windows app package.
2. Add an idempotent item-menu action and accessible editor for setting, editing, and clearing the preview.
3. Persist preview text by history item ID and observe pin/text/list changes; restore the original row label on unpin and remove stale records.
4. Keep all behavior fail-soft when expected Windows WebView bindings or storage are unavailable.

## Todo

- [x] Complete the production page-script changes in `mods/winv-panel-tweaks.wh.cpp`, including native text delegation, keyboard, menu, movement, full-list reconciliation and replacement initialization review fixes.
- [x] Prove preview changes presentation only and leave Windows' paste action unchanged in the synthetic fixture.

## Success Criteria

The item-specific editor works, preview is shown only while that item is pinned,
and unpin/delete restores the original row and clears its metadata without
changing native paste behavior.
