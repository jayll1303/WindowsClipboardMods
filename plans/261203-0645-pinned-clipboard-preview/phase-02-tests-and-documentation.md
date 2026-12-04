---
phase: 2
title: "Tests and Documentation"
status: completed
priority: P2
effort: ""
dependencies: [1]
---

# Phase 2: Tests and Documentation

## Overview

Add synthetic EdgeHTML regression coverage for preview behavior and document
the user flow, per-item semantics, and privacy limitation.

## Requirements

- [x] Tests cover set/edit/clear, pinned-only masking, unpin cleanup, duplicate independence, persistence across panel reinstalls, native text delegation, synthetic native key notifications and all menu actions across scales.
- [x] The existing scaling suite still passes, and documentation states that this is display masking, not data protection.

## Implementation Steps

1. Extend the Windows test fixture with synthetic Knockout clipboard items and deterministic preview storage.
2. Assert the production page script's preview lifecycle and unchanged synthetic paste callback.
3. Update the mod Readme/settings description and test instructions to cover preview text.
4. Run native and EdgeHTML regression suites through `ak host gate`.

## Todo

- [x] Add regression tests in `tests/` using synthetic text only.
- [x] Update `mods/winv-panel-tweaks.wh.cpp` documentation and `tests/README.md`.
- [x] Run existing scaling cases and expanded native-contract preview cases after full-list refresh/initialization fixes; 71 settings + 130 scaling + 101 preview checks pass. Live-only checks remain unverified.

## Success Criteria

All automated tests pass on Windows 11 build 26200, prior scaling coverage is
unchanged, and docs describe the per-item flow and its privacy boundary.
