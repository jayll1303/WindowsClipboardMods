---
title: "Preview text for pinned clipboard items"
description: "Add per-history-item preview text for pinned Win+V clipboard entries while preserving the original content for paste."
status: completed
priority: P2
effort: 1d
issue: 4
branch: feat/issue-8001-private-clipboard-scaling
tags: [feature, clipboard]
created: 2026-12-03
---

# Preview text for pinned clipboard items

## Overview

Add a custom display label to an individual clipboard history item when it is
pinned in Win+V. Windows exposes only a 200-character text preview to this
mod, so duplicate text entries remain independent rather than being grouped by
an incomplete value.

## Goals

| # | Goal | Priority |
|---|------|----------|
| 1 | Add per-item preview behavior and persistence | P2 |
| 2 | Add regression coverage and document behavior | P2 |
| 3 | Review the isolated diff and verify the integrated result | P2 |

## Phases

| # | Phase | Status |
|---|-------|--------|
| 1 | [Preview Behavior](./phase-01-start.md) | Complete; full-list refresh and initialization fixes integrated |
| 2 | [Tests and Documentation](./phase-02-tests-and-documentation.md) | Complete; 302 integrated checks passed |
| 3 | [Isolated Review and Verification](./phase-03-isolated-review-and-verification.md) | Complete; independent final review found no blockers |

## Success Criteria

- [x] A pinned history item can set, edit, and clear its own preview from its item menu.
- [x] Only that item's pinned row displays the preview; unpinning or deleting it removes the preview.
- [x] Selecting/pasting still uses the original content, and preview state survives closing/reopening the panel (source inspection and synthetic selection/storage only).
- [x] Identical-text history entries remain independent.
- [x] Automated tests and user documentation cover the behavior and its UI-only privacy limit.

These criteria are verified within the authorized synthetic-only scope. Actual
TextInputHost delivery, live paste and hosted-storage persistence remain unverified.

<!-- slug: pinned-clipboard-preview -->

## Execution evidence

- Scope recovered from issue #4: synthetic data only; do not read or alter the live clipboard, push, open a PR, merge, or publish upstream.
- Integrated verification on 2026-12-03: `ak host gate -- powershell -NoProfile -ExecutionPolicy Bypass -File tests\run-scaling-tests.ps1` passed 71 settings, 130 scaling, and 6 preview checks (207 total; 0 failures) with EdgeHTML 18.26200.
- The first independent review's five fixes are integrated; the orchestrator reran 71 settings, 130 scaling and 19 asynchronous preview checks (220 total, 0 failures or page errors), plus all 19 preview cases at item scale 50%.
- The second independent review found three native-host blockers: HTML focus does not establish text delegation; synthetic native Tab/Enter events need explicit navigation/activation; the extra menu slot clips native actions at 200% item scale. Their fixes are integrated. The orchestrator reran 71 settings + 130 scaling + 80 preview checks (281 total, 0 failures or page errors).
- The third review's movement/replacement fixes are integrated. The orchestrator verified 71 settings + 130 scaling + 89 preview checks (290 total, 0 failures or page errors), including actual scrolling/filtering and native retained-object replacement with Knockout row recreation.
- The fourth review has completed. Its two P2 blockers in full-list refresh cleanup and editor retention during same-ID preview initialization are fixed. The continuation reproduced the missing cleanup and lost-draft failures before the production fix, then verified 71 settings + 130 scaling + 101 preview checks (302 total, 0 failures or page errors).
- The final fresh independent read-only review found no unresolved blockers in the inspected synthetic scope, cross-checked the installed Windows package and all 101 preview scenarios, and verified the 302-pass artifacts. All three local phases are complete. Issue #4 remains OPEN / `in review` for delivery; no remote issue update, commit, push or PR was performed in this continuation.
- Live Win+V operations remain unverified by design; synthetic tests exercise the production page script and original-item callback only.
