---
title: Win+V Panel Tweaks 1.8.0
date: 2026-12-24
summary: "Three more themes (OLED, Paper, Neo Brutalism), automatic text lines, calmer menu and deletion under a theme, and text that ends before a selected clip's buttons."
---

# Win+V Panel Tweaks 1.8.0

## Decisions

- **Text lines got new setting names.** Windhawk stores a setting's default at
  install, so a stored 3 and 3 can't be told from a choice. The owner chose a new
  pair with 0 as automatic. Old values other than 3 and 3 stay in use until a number
  is entered in the new pair.
- **A setting wins over the look.** The owner's 3 and 3 had no effect with a theme.
  Now any number counts; only automatic gives a theme's own rows.
- **Windows' animations are shortened, not removed.** Windows waits for their end
  before it moves the focus or takes a clip out of the list, for up to two seconds.
  Under a theme they run for 1 ms without a movement and the theme draws its own.
- **Buttons never share space with text.** On cards they went beside the Alt label;
  in lists the text ends with an ellipsis before them. Moving the text or raising the
  row was rejected, because the clips would jump with the selection.

- **Moving rows carry the mod's own mark.** Windows' classes stay on the rows for half
  a second after a deletion. A theme that moved rows by those classes made a quick
  second deletion wait two seconds, which the independent review found.

## What the tests taught

- The first version of that mark passed every new deletion case and still held up
  Clear all, whose pinned clips move in a second step. A case for Clear all right
  after a deletion found it.
- The long theme cases ran only for the first three themes. Running them for the
  others found two defects the pictures had not shown: OLED labels of several lines
  ran under the buttons, and the card themes were 2 to 4 pixels wider than the panel.
- The animation cases use Windows' real two-second wait. On a machine at full load
  they can fail with "Windows waited in vain"; run them apart from other suites.

## Open

See the [notes for the next version](../reports/261224-1110-winv-next-version-notes.md).
