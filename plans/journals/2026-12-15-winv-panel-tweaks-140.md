---
title: Win+V Panel Tweaks 1.4.0
date: 2026-12-15
summary: "Validated 1.4.0 on Windows 11 with 449 passing checks and builds for x86, x64 and ARM64."
---

# Win+V Panel Tweaks 1.4.0

## What happened

Release preparation moved the Win+V Panel Tweaks mod from the upstream 1.3.0 baseline to version 1.4.0 on `feat/clipboard-search-quick-paste` (source PR #7). Before the final keyboard fixes, the user confirmed live clipboard search, Alt+1–9 quick-paste, and pinned-label editing on 1.4.0.

## Keyboard fixes

Windows handles Escape on key release. The first Escape now clears a search in the field or results without closing the panel. Ctrl+F no longer suppresses a later Escape. Delayed preview text refreshes the results. Quick-paste waits for Alt release and drops a pending selection if its row disappears, the panel hides or label editing starts.

## Verification

On Windows 11 build 26200, mod Git blob `b7cd9dd6f87884d038482566680e41118e67f206` passed 11 Node checks, 71 native settings checks, 86 storage checks, 19 bridge checks, 130 scaling cases and 132 EdgeHTML preview and keyboard cases. The automated tests used synthetic history. Independent review found no remaining blockers.

Windhawk's compiler script built x86, x64 and ARM64 DLLs. The upstream mod and changelog validator reported zero errors and zero manual review items. Symbol extraction succeeded.

This entry records checks before submission. The Windhawk maintainers decide when to merge and publish the update.
