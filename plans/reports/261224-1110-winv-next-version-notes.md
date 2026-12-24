# Win+V Panel Tweaks: notes for the version after 1.7.0

Collected from the AI review of windhawk-mods#9196 and from the last label review.
None of these blocks 1.7.0, and none has been checked further unless it says so.

## Optional, from the review

- Layout logging (`LogPanelLayout`, the `SizeChanged` handler that only calls it,
  `g_fittedParts`, `ValidFittedParts` and the text `fitPanel` builds) walks the
  visual tree on every resize and height report, also with logging off. Drop it, or
  walk only when the result is logged.
- The theme pictures in the readme are test renders. Real screenshots would show the
  title row too.

## Behavior, from the review

- Type detection takes ordinary text for a command ("Make sure to", "Set up the
  meeting") and file names such as `notes.txt` for a link. Ask for a leading `$` or
  `>`, or an argument, and for a scheme, `www.` or a short list of domains.
- "Clipboard", "Emoji and more" and "Clear all" are English only and replace text
  Windows localizes. Windows' own texts could be read instead.
- A theme hides the title row's close button, so mouse and touch can close the panel
  only by a click outside.
- In high contrast the title row stays empty: the theme's title goes, but Windows'
  contents stay collapsed.
- The theme's title goes into the first cell if Windows ever gives the title row's
  grid several columns or rows. Let it span them.

## Label cases for the tests only

- The table of label requests has no row for a clip's first label alone: refused, sent
  but never stored, and stored without an answer, with nothing following it. A
  refused first label has a test of its own.
- The table does not cover unpinning while a write is waiting. Unpinning shows the
  text at once, by design.
- The table shortens the page's two-second wait. One case could use the real wait.
- The table was shown to fail on the build before the rule with Windows default only,
  not with the three themes.
