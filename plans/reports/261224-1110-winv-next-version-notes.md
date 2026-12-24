# Win+V Panel Tweaks: notes for the version after 1.8.0

Collected from the AI review of windhawk-mods#9196, from the label reviews and from
the work on 1.8.0. None of these blocks 1.8.0, and none has been checked further
unless it says so.

1.8.0 took care of two points of this list: ordinary text and file names taken for
commands and links, and the title row's close button that a theme hid.

## Windows' own wait after a deletion

In Windows default, deleting a clip while search or Pinned hides others can take up
to two seconds until the list settles. Windows waits for the end of an animation on
every clip, and the clips the mod hides never report one, so it gives up after two
seconds. Earlier versions do the same and 1.8.0 leaves it. Themes don't have this
wait. A fix would have to change how Windows default animates.

## Optional, from the review

- Layout logging (`LogPanelLayout`, the `SizeChanged` handler that only calls it,
  `g_fittedParts`, `ValidFittedParts` and the text `fitPanel` builds) walks the
  visual tree on every resize and height report, also with logging off. Drop it, or
  walk only when the result is logged.
- The theme pictures in the readme are test renders. They show the title row now,
  but real screenshots would show the panel as Windows draws it.

## Behavior

- "Clipboard", "Emoji and more" and "Clear all" are English only and replace text
  Windows localizes. Windows' own texts could be read instead.
- In high contrast the title row stays empty beside the close button: the theme's
  title goes, but Windows' contents stay collapsed.
- The theme's title goes into the first cell if Windows ever gives the title row's
  grid several columns or rows. Let it span them.
- In a right-to-left panel, and in rows narrower than about 16 characters, the "..."
  and Pin buttons still cover the end of a selected clip's text in the list themes.
- A narrow Neo Brutalism card hides its type mark while it is selected, to make room
  for the buttons.

## Label cases for the tests only

- The table of label requests has no row for a clip's first label alone: refused, sent
  but never stored, and stored without an answer, with nothing following it. A
  refused first label has a test of its own.
- The table does not cover unpinning while a write is waiting. Unpinning shows the
  text at once, by design.
- The table shortens the page's two-second wait. One case could use the real wait.
- The table was shown to fail on the build before the rule with Windows default only,
  not with the themes.
