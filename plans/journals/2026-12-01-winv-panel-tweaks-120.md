---
title: Win+V Panel Tweaks 1.2.0
date: 2026-12-01
summary: "Record 1.2.0 clipboard privacy opt-in, item scaling, validation, and pending release submission."
---

# Win+V Panel Tweaks 1.2.0

## Context and changes

Issue [#8001](https://github.com/ramensoftware/windhawk-mods/issues/8001) requests clipboard history for copies from private Chrome/Edge windows and independent clipboard item scaling. Work is on `feat/issue-8001-private-clipboard-scaling`, created from `main` at `46c8ebe`; mod metadata is now `1.2.0`.

- Added item scaling from 50% to 200%, default 100%, layered on native panel scaling. It scales card contents and height without changing card width.
- Added a default-off, opt-in Chrome/Edge hook that changes `CanIncludeInClipboardHistory` from 0 to 1 while preserving `CanUploadToCloudClipboard` and explicit exclusion markers.

## Validation recorded

The prior verification passed all 71 native C++ settings cases and 130 real EdgeHTML render cases on EdgeHTML `18.26200`. Three deliberate mutants were rejected: a missing item override, a double multiplier, and an inverted `keepScale` mapping. Because EdgeHTML CSSOM reports misleading `font-size` values for `calc()`/`var()`, rendering checks measure actual glyph ranges.

The user explicitly confirmed that live testing in Windhawk works; the exact scenarios tested were not specified. A fresh independent tester passed the same 201 cases, JavaScript syntax checking and x86/x64 object compilation against source SHA256 `44F0BB2EF49C89728F5869499AEFCA00E57D2E739625457E8025D9DF56BA7D60`.

Independent code review approved the release with no blocking defects; the docs audit also passed. The upstream mod validator reported zero errors and zero manual review items. Browser-hook unit coverage remains a documented gap; the automated render tests do not exercise the live clipboard.

## Release status

Upstream source was observed at store version `1.1.0`, and prior PR #7860 was merged. Submission of `1.2.0` is expected through a fork PR containing only `mods/winv-panel-tweaks.wh.cpp`; tests remain in the source repository.

Local review is complete and upstream submission is pending. Publication has not happened; this entry records no release merge or deployment.

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.
