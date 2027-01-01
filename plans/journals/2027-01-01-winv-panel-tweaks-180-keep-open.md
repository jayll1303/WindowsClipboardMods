---
title: Win+V Panel Tweaks 1.8.0
date: 2027-01-01
summary: "Released the keep-open option (PR 23) as 1.8.0 on top of the served 1.7.0. The 1.8.0 theme work of 2026-12-24 had shipped inside 1.7.0, so the number was free."
---

# Win+V Panel Tweaks 1.8.0

## What was released

1.8.0 is the served 1.7.0 plus **Keep the panel open after pasting** from PR 23,
and a readme line on why the panel can still close after a paste. A warning not
to run it with Win+V Multi Paste was dropped after its author wrote in PR 9565
that they will close that PR once 1.8.0 is merged.

Before publishing, Windhawk's catalog and mod file showed 1.7.0, byte-identical
to the base of PR 23, with the six themes. The Shift+Enter work is not included.

## Numbering

The journal of 2026-12-24 describes an earlier 1.8.0 (OLED, Paper, Neo
Brutalism, automatic text lines). That work was published as 1.7.0.

## Open points

- The owner reported the live test of PR 23 as OK without listing the checks run.
- Running with Win+V Multi Paste, scrollbar clicks, touch panning and very short
  touchpad taps are untested.
- MBdr's file in ramensoftware/windhawk-mods PR 9565 declares `@author MBdr` and
  `@license MIT` but carries no copyright line. The line
  "Copyright (c) 2026 MBdr" in our source was written from those two fields.
