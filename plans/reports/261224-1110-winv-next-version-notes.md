# Win+V Panel Tweaks: notes for the version after 1.8.0

Collected from the AI review of windhawk-mods#9196, from the label reviews, from the
independent review of 1.8.0 and from the work on it. None of these blocks 1.8.0, and none has been checked further
unless it says so.

1.8.0 took care of two points of this list: ordinary text and file names taken for
commands and links, and the title row's close button that a theme hid.

## Windows' own wait after a deletion

In Windows default, deleting a clip while search or Pinned hides others can take up
to two seconds until the list settles. Windows waits for the end of an animation on
every clip, and the clips the mod hides never report one, so it gives up after two
seconds. Earlier versions do the same and 1.8.0 leaves it. A fix would have to change
how Windows default animates.

Windows default can also wait two seconds when the next clip is deleted about 150 ms
after the last one, before Windows has taken its classes off the rows.

Themes don't wait while search or Pinned hides clips. The first build of 1.8.0 did
wait under a theme when clips were deleted less than about half a second apart. That
is fixed: under a theme the rows move by marks of the mod's own.

## Text line settings

- An old pair with a 0 or a negative number in it now means automatic. In 1.7.0, 0
  and 6 meant 1 to 6 lines. Those numbers were outside the documented 1 to 100. See
  `LoadTextLines`. Found by reading.
- Windhawk's YAML settings mode rejects the old names `minimumTextLines` and
  `maximumTextLines` after the update. Whoever removes them there to be able to save
  loses the old values. The normal settings form keeps them. Found by reading.

## Not proven: the title row's close button

`CloseButtonRoom` calls `TransformToVisual` on the close button it found at the first
look. If Windows built that button anew while the title row stayed, the call could
throw inside the page message handler, and that message's height or label reply would
be lost. There is no sign that Windows does this.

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
