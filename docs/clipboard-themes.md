# Win+V clipboard themes

Win+V Panel Tweaks 1.8.0 has six themes on one engine: **Command**, **Compact**
and **Terminal**, which came with 1.7.0, and **OLED**, **Paper** and **Neo
Brutalism**, new in 1.8.0. The [mod's embedded readme](../mods/winv-panel-tweaks.wh.cpp)
describes the shipped behavior and settings. This page records the target
design and how the release keeps the native panel and its settings intact.

**A theme changes how the panel looks. Every other setting keeps the meaning it
has with Windows default.** Where a concept and a setting conflict, the setting
wins. See [The settings contract](#the-settings-contract).

The other three presets (Studio, Shelf and Liquid Glass) and the Shelf and
Split layouts stay on the `feat/theme-concept-parity` branch until each passes
its own release checks.

## Command

Keep search at the top and align shortcuts down the right edge. With search
enabled, type a few characters and press Enter to paste the first result.
Show pin and more actions on hover or keyboard focus. Move Clear all into the
overflow menu.

![Command concept with six compact rows and keyboard hints](theme-concepts/command.png)

The concept image is the acceptance target. The repository's
[test render](../images/winv-170-theme-command.png) is drawn in EdgeHTML with
Windows' clipboard styles and synthetic clips; it is not a screenshot of the
live panel.

The render matches the concept's structure: the search field with a rule under
it, All and Pinned (with a pin glyph) with an accent underline under the active
tab, an accent bar at the
left of the selected row, a pin after a pinned clip's name, a tag for labeled
clips, `</>` for commands, lines for text, and the key hints. The rows and the
search field share the same left and right edges at any panel width and
scale. Known differences:

- The concept has a "..." in the search field. Its menu held only Clear all, so
  Clear all itself stands at the end of the tabs instead (see
  [Clear all](#clear-all)). The same goes for the other concepts.
- Windows' own tab strip (Emoji, GIF, ...) stays above the search bar; the
  hidden tab row setting removes it. The title row above it is not in the
  concept (see [Title row](#title-row)).
- At the default panel height a row band can stay empty above the key hints,
  because the hints start where the last whole row ends (see below).
- An image row shows the image's name when Windows knows it, and its size
  otherwise; the concept shows the size.
- Font sizes, row height and the search caret follow Windows' panel scale
  rather than the concept's proportions.
- Windows' icon fonts have no angle-bracket code icon, so the command mark is
  the text `</>` in the code font.
- When the text would get less than four times its font size (about eight
  characters), or under twice its font size beside a hovered clip's "..." and
  Pin, the rows give way in steps: first the Alt chips shorten to their number,
  then padding, type icons and thumbnails shrink, then the icons and
  thumbnails go. The number always stays, because quick-paste promises it. At
  50% panel width this starts at 100% clip size; at the
  default width and clip size the rows stay as above, and from 150% clip size
  the chips can shorten. At 50% width and 200% clip size a pinned clip still
  shows only about six characters.

Windows centers the clipboard list inside two wrappers and sizes it from the
panel width. Command overrides both so the list takes the header's margins;
the EdgeHTML suite checks the edges at 280, 360 and 540 px and at 1x and 1.5x
scale.

## Compact

Show all nine quick-paste targets at once: a single line per clip, small icons
and a fixed shortcut column. If the height or the text size prevents nine rows
from fitting, the list scrolls and the focused row stays in view.

![Compact concept with nine single-line clips labeled Alt 1 through Alt 9](theme-concepts/compact.png)

Compact is data on the shared engine: an entry in `presets` (`installTheme`)
with its palette, row heights, text size and spacing, which `paint` and
`fitLevel` both read, plus its own touches in `themed`. The
[test render](../images/winv-170-theme-compact.png) matches the concept's
search field and placeholder, bold All tab with a rule under the tabs, rows
wider than the search field, blue type icons, terminal icon, eyedropper in the
clip's color, ruled rows and full height accent bar. Where the concept and the
real panel conflict, usability in the panel decides. Known differences:

- Rows are 26 units high; the concept's proportions give 28 at 360 px. With
  Windows' title row and tabs, only 26 leaves room for nine rows and the
  search field in the default 400 px panel.
- Hovered or selected rows show "..." and Pin, the only way to the clip menu with
  a mouse besides a right-click.
- The title row and Windows' tabs stay above the search field.
- Rows stop 8 units from the panel edge, more than in the concept, which
  leaves Windows' scrollbar its place clear of the Alt labels. The labels end
  where the title row's shortcut does, 6 units inside the search field.
- Website and app logos and the map pin are not drawn: links, email addresses
  and labels have the engine's icons. Icons are outlines without a light fill.
- An image Windows has no file name for shows a thumbnail in the icon's place,
  to tell screenshots apart. Pinned clips keep the pin after their name.
- The background is one color; the concept's gradient is its wallpaper showing
  through.
- An eyedropper too close to the background moves toward the text color, only
  until it reaches a contrast of 3:1 on the panel and on the selected row.

Compact is light in Windows' dark mode too, as the concept shows it. An
earlier dark palette made it look like Command in another color. A preset
without a `dark` palette is light only, and then the whole panel is:

- Windows' page takes every color, on all of its tabs, from variables it
  writes on the root for the current mode. `windowsColors` sets the same names
  on the body, so Emoji, GIF, Kaomoji, Symbols, their search box, tooltips,
  messages and the scrollbar are light too. Windows keeps updating its own
  variables, so removing the theme's style is all it takes to give them back.
  A new variable in a Windows update would keep Windows' color until it is
  added; the EdgeHTML suite reads the names from the installed Windows and
  fails then.
- Windows writes the text of the search and label fields itself, in the colors
  the page's fields have.
- The mod gives the WebView's own background the panel's color, because it
  shows for a moment where the panel grows before the page paints there.
- High contrast leaves all of these to Windows. Turned on while the theme is
  in use, it takes the title row back at the next open.

Compact has no key hints. A blank band covers a last row that would be cut,
and popups may cover the band. A panel fitted to one clip is too low for the
label editor, so it grows [while the editor is open](#popups-in-a-short-panel).

## Terminal

One phosphor green on near-black, a monospace font and square corners. The
selected row is a solid green block with dark text.

![Terminal concept with a double frame, type codes and an inverted row](theme-concepts/terminal.png)

The [test render](../images/winv-170-theme-terminal.png) is the page in EdgeHTML
under the title row as the mod draws it on real XAML elements, with synthetic
clips; it is not a screenshot of the live panel.

**One frame.** The double line runs around the whole panel. Windows' title row
is a XAML element above the page, so the mod draws the frame's top there and
the page draws the sides and the bottom, both at 4 and 8 DIP from the panel's
edge. Those distances don't follow the panel scale, because the title row
doesn't either; everything inside the frame does. The lines are whole device
pixels in the page.

**Title row.** It shows `C:\> clipboard`. The block cursor stands there while
search is off and moves into the search field when it is on. On Emoji and the
other tabs only the prompt stays.

**Colors.** Terminal is green on black in both Windows modes. High contrast
hides the frame and keeps Windows' colors.

Known differences from the concept:

- Windows' tabs stay above the header, in the theme's green, with the open
  one in brackets; the title row above them is not in the concept.
- [Clear all] is at the end of the header, dimmer than the tabs, and the selected
  row shows "..." and Pin before its Alt label.
- The font is Consolas, which every Windows 11 has.
- A row is 38 units high, so that five clips fit
  Windows' default height with search on.
- An image without a known name shows a small thumbnail, tinted green until
  its row is selected, and its size. A copied file has the code FIL; an email
  address counts as TXT.
- The background is flat.

## OLED

White on true black in both Windows modes, without rules between the clips. The
selected row is a solid white block with round corners, wider than the search
field; the pointer only fills a row with dark gray. Text and icons are larger
than in the other lists, and an image row is higher than the rest (`imageRow`).

![OLED concept with a white selected row on black](theme-concepts/oled.png)

Known differences between the concept and the
[test render](../images/winv-170-theme-oled.png): the panel has Windows' border instead of the concept's thin
outline, Clear all is beside the tabs, and a label's icon is a pin
without an envelope, because the mod cannot know that a label is about email.

## Paper and Neo Brutalism

Both show the clips as cards in two columns and share one grid: the `grid`
sizes in the preset, the `cards` rules in `paint`, and `fitGrid`. Each adds only
its own look in `themed`.

![Paper concept with six cards in two columns](theme-concepts/paper.png)

![Neo Brutalism concept with six colored tiles in two columns](theme-concepts/neo.png)

Test renders: [Paper](../images/winv-170-theme-paper.png) and
[Neo Brutalism](../images/winv-170-theme-neo.png).

- **Cards.** A card holds two lines of text. Links, commands and paths stay on one
  line and end in "...", so no word breaks in the middle. The Alt label has a
  corner of its own, and "..." and Pin show beside it, in the strip no text reaches. A card with an image
  is higher, and so is the card beside it.
- **Maximum visible items** counts clips. With an odd maximum the last of them
  would leave room for one more beside it, so that clip takes both columns.
  **Minimum visible items** reserves whole lines of cards: a minimum of 3 keeps
  the room of 4.
- **Panel width.** A panel too narrow for the text of two cards, under about 95%
  of Windows' width, shows one column. The clip size never changes the number of
  columns; large text in a card drops the icon beside it and shortens the Alt
  label to its number.
- **Text lines.** Limits the user enters work as in the lists. Cards side by
  side are as high as the higher one, and the mark above a link or a label stands
  in the space over the text, so it adds no height.
- **Keys.** Up, Down, Page Up and Page Down are Windows' own and go by where the
  cards stand. Left, Right, Home and End are the mod's in a grid: Windows counts
  the clips that search or Pinned hide too, and stops at one. Left and Right follow
  the clips' order from line to line, and from the last clip to the first, as in
  Windows' list.
- **Default height.** A line of cards the panel cuts stays in view, because a band
  over it would leave a third of the panel empty.

Both are light in Windows' dark mode too, [as Compact is](#compact). Known
differences from the concepts: website logos are not drawn, a color's text is
dark or white, whichever shows better on it, the panel has Windows' border, and
Clear all is in the header, in a small bordered box in Neo Brutalism.

## Popups in a short panel

Every control of the two popups (clip menu, label editor) stays inside the panel and can be focused and clicked at every valid
panel width and clip size; a popup taller than the panel scrolls.

The label editor is drawn over by Windows' own text box, which is placed once
at the label field; if the field moves, the editor closes rather than leave
that box behind. So the editor's popup itself never scrolls: the field stays
put and only the buttons under it scroll, Tab scrolls them to the focused
button, and a wheel over the popup never reaches the list. When the buttons'
area, as laid out, cannot hold one whole button, the "Edit label" heading and
the hint are hidden and the buttons take only their text's height. The line
for a failed save's message is kept from the start, so the message neither
moves the field nor takes room from the buttons, and Save can be pressed
again. When even this short form does not fit a panel with "Maximum visible
items" set, the editor asks for the missing height (`editorRoom`). The panel
grows below the field, shows no more clips, and goes back to its height when
the editor closes. Scrolling the list itself, outside the popup, still moves the clip
and closes the editor, as in the native panel.

A menu shows its focused item when it opens and when the focus moves; a wheel
scroll keeps the position the user scrolled to.

## Title row

Windows keeps 32 DIP above the page for its "Emoji and more" title. A theme
takes Windows' title away there and shows its own, so the space above the tabs
is not an empty band. Windows' close button stays in its place, drawn for a
light or dark panel, and the shortcut ends before it:

| Theme | Left | Right |
| --- | --- | --- |
| Command | Clipboard, semibold | Win and V as key caps |
| Compact | Clipboard, small | Win+V, small and muted |
| Terminal | `C:\> clipboard` in the frame | Win+V |
| OLED, Paper | as Compact | as Compact |
| Neo Brutalism | as Command | as Command |

On Windows' other tabs Command and Compact show "Emoji and more" and the
shortcut becomes Win+., which opens them. Below 240 DIP of width the shortcut
is left out. The title starts and ends where Windows' tabs, the header and the
rows' content do (`inset` in the preset). Its text does not follow the panel
scale, because the row's height doesn't.

The page sends the style, colors, inset and texts; the mod accepts only a
short line of plain characters. Its elements have no event handlers and are
hidden from screen readers, which already get the panel's own name. Windows'
own contents come back as they were on a theme change and on unload. High
contrast has no title: the row keeps Windows' color and close button, and is
empty beside it.

## Opening the panel

Windows empties the clipboard's list and builds it again on every open. A
theme draws each new row as soon as it is added, before the page can paint it,
so Windows' own cards never show for a moment. While the list loads, the panel
keeps the theme's colors, its key hints and what it knows about the clips.

The mod hides nothing while it waits, so the panel can't get stuck blank. If
the list has not come after three seconds with the panel open, as when Windows
can't read the history, the key hints go until the next list comes. An empty
history shows Windows' own message in the theme's colors.

Windows' tabs stay in the same place in the Clipboard view and on Emoji and
the other tabs.

## What stays the same

- **Windows default** (`clipboardTheme: native`, the default) leaves the panel
  exactly as 1.6.0 draws it. A saved theme name this release does not offer
  also keeps the native panel.
- Win+V opens all clips and the configured pinned shortcut (Win+Alt+V by
  default) opens Pinned. Search and quick-paste keep their settings.
- Alt+1 to Alt+9 follow the filtered order, including in Pinned. The number on
  a clip always pastes that clip.
- Labeled clips stay masked until the user reveals the original; pasting uses
  the original content.
- Opening a clip's menu never moves the clips, their scroll position or their
  shortcut numbers. Right-click opens it; Escape and a click elsewhere close
  it, and Escape in the label editor returns to the menu first.
- Panel width, Center of the screen, Clipboard item size and the hidden tab
  settings, including the hidden tab row, work as in 1.6.0. Windows' Emoji,
  GIF, Kaomoji and Symbols tabs stay, in the theme's colors.
- While a theme is active the native "Emoji and more" title row keeps its
  32 DIP, takes the theme's background color and shows the theme's
  [title](#title-row) beside Windows' close button. Windows sizes the WebView to the panel
  minus that row whether it shows or not, so taking the row out left an
  unthemed strip above and below the page. Windows default, disabling or
  unloading the mod restore it. Win+. still opens Emoji.

### The settings contract

A theme changes how the panel looks, not what a setting means. What the two
share is decided as follows:

| Setting | With a theme |
| --- | --- |
| Panel width, position, private browser copies, pinned shortcut | Handled outside the page; a theme never sees them |
| Maximum and minimum visible items | Count whole clips, [in a grid too](#paper-and-neo-brutalism); 0 keeps Windows' height |
| Minimum and maximum text lines | 0 and 0 (automatic): the theme's own row. Any number: reserve the minimum, wrap up to the maximum, 3 and 3 included |
| Scale content with the panel, Clipboard item size | Scale the rows as they scale Windows' cards; the width stays |
| Hidden tabs | Each hides its tab; all five hide the row |
| Pinned button | Off: no Pinned tab. The shortcut still opens the pinned clips |
| Search box, quick-paste | Off: no search field, no Alt labels. On: the first nine visible clips are always marked |

Automatic line limits keep the look the owner approved for a theme, and
Windows' three-line card in Windows default. One automatic value beside a number
becomes 1 (minimum) or the larger of 3 and the minimum (maximum); a maximum
below the minimum is raised to it. With numbers a row is the
one-line row plus 20 units for each further line, as in Windows' cards. The
icon, pin mark, buttons, Alt label and accent bar stay centered on it. Image and file
rows keep their height, as Windows' do. A labeled clip follows the limits with
its label, as in Windows default, so its row never tells how long the text is.
With a maximum over one line the text ends before the "..." and Pin buttons, so a
selected clip shows every line whole. Where that would leave less than about 16
characters, in a narrow panel or at a large clip size, they cover the ends of the
lines. A one-line row uses its whole width until it is selected; then its text ends
with an ellipsis before the buttons and nothing else in the row moves.

The limits are stored as `textLinesMinimum` and `textLinesMaximum`. Up to 1.7
they were `minimumTextLines` and `maximumTextLines` with a default of 3, which
Windhawk wrote to its storage at install, so a stored 3 and 3 cannot be told from
a choice. The mod still reads that old pair while both new settings are 0 and no
number was ever entered in them: 3 and 3, a missing or an invalid value mean
automatic, any other pair stays in use. The first number entered in a new setting
sets a flag in the mod's own storage, and the old pair is ignored from then on.
Windhawk reads a stored setting by its name, whether the mod still declares it or
not; saving the settings as YAML may drop the old pair, which then means automatic.

Screen readers get the label as the row's name, never the text, with every look.
A focused clip taller than the list shows its top, right under the header.

Screen space limits a fitted panel as it does without a theme.

`tests/preview.test.js` holds this contract as scenarios that run for Windows
default and for every entry in `presets`, read from the script itself, so a new
theme is tested without being listed anywhere. The native settings test does
the same for what reaches the page, and the Node suite checks that the setting,
the script and the mod offer the same themes.

### Sizing

"Maximum visible items" fits the first visible rows, whatever their height, and
"Minimum visible items" reserves missing rows at the height of a row with the
minimum number of lines. The fitted height includes the key hints at the
bottom. When the panel is not fitted, the key hints start where the last whole
row ends instead of cutting a row in half, unless that would leave more than a
one-line row empty: a long clip is then cut, as Windows cuts it. Item fitting
still counts only the hints' own height, so the two do not feed each other. The page counts the
native 32-DIP title row and the mod requests that height as is. A fitted page
fills the WebView instead of the height Windows last reported to it, which can
lag a resize. At a fractional display scale the page ends on a whole device
pixel, so differences under one pixel are ignored: counting them made the panel
ask for one pixel more and one less in turn. While the panel closes or switches views no clipboard rows
show, and with item fitting on the last fitted height is kept, so the panel
opens at it once instead of at Windows' size first. With item fitting off
the page always gives the panel back to Windows' own height.

Windows' Up and Down move focus to the next row that shows anywhere in the
list, also under the key hints or the header; such a row is scrolled clear of
both. Windows' scrollbar runs beside the rows, inside the panel edge. Without
search, All and Pinned sit on a rule with Clear all at its end, and Windows' tabs
sit closer to them.

The mod logs the panel's layout when it changes: the panel, the title row, the
grid rows and each element from the WebView up to the title's grid (height,
actual height, alignment, maximum height, clip, row), then the fitted height
and how the page measured it. The log has sizes only.

## One look per theme

A theme has no settings of its own: the panel showed them in a page of
controls during development, and the owner chose one good look per theme
instead. Command follows Windows' light and dark mode, also when it changes
between two opens of the panel; Compact, Paper and Neo Brutalism are always
light, OLED and Terminal always dark.
High contrast uses Windows' colors, and Command fades in only while Windows'
animations are on. Choices a development build stored are left in Windhawk's
storage and never read.

### Clear all

The button is Windows' own, only restyled and placed at the end of the row with All
and Pinned. Its text and its name for screen readers are Windows', in Windows'
language, and so are its click, its keys and the focus afterwards. Windows removes it
when there is nothing to clear, and the mod hides it in the Pinned view, as in Windows
default. The tabs, the header and the clips stand in the same place without it.

It is quieter than the tabs: muted text in Command, Compact, OLED and Paper,
`[Clear all]` in Terminal and a small box in Neo Brutalism. `fitClearAll` measures
whether the text fits beside the tabs. If it does not, because the panel is narrow or the
language needs more room, an icon takes its place, with the text as a tooltip. In a
panel narrower than about 250 pixels at 100% the tabs of Command, Terminal and Neo
Brutalism are closer together, also while the button is away.

### Motion

Windows slides a clip to the left when its menu opens, moves the clips under a
deleted one up by the height of its own card, and slides all clips out sideways on
Clear all. Those movements belong to Windows' list of equal cards. Under a theme:

| Moment | Lists | Paper, Neo Brutalism | Terminal |
| --- | --- | --- | --- |
| "..." opens, closes, or gives way to another clip's | The clip stands still; the menu fades in, in Command and Compact a little from above | The same: Paper from below, Neo Brutalism with a short step toward its place, without fading | No motion |
| A clip is deleted | It shrinks and fades as in Windows; the others move to where they then stand | The same, all at once | No motion |
| Clear all | Clips slide out as in Windows; pinned clips move to their places | Clips fade where they are | No motion |

Search, Pinned, pinning, the label editor, hover and selection have no movement.
With Windows' animation effects off nothing moves, and in Windows default all of
Windows' animations stay.

Windows waits for the end of its own animations before it moves the focus or
removes a menu or a clip, up to two seconds. The themes therefore replace what
those animations draw and keep their names and events, also for clips that search
or Pinned hides. Windows takes its classes off the rows only half a second after a
deletion, so the rows move by the mod's own `data-winv-moving`, set as each deletion
or Clear all starts. That way the next deletion can start before then.

## Release verification

The automated checks are listed in [tests/README.md](../tests/README.md#clipboard-themes).
Before each release, check in the live panel:

1. Each theme with search on and off, keyboard navigation, pinned labels and
   quick-paste, at 100% and a larger display scale.
2. Maximum and minimum visible items and text lines with each theme, with and
   without the hidden tab row. At a maximum of 1, open and close Compact's label
   editor: the panel grows for it and goes back.
3. Command and Compact: the title lines up with the tabs and the rows, without
   a seam under it, and changes on Emoji. Terminal: the frame meets without a gap or step between the title row and
   the page, at each display scale in use, also on Emoji and in high contrast.
4. Compact with Windows dark: opening, changing tabs, searching and closing show
   no dark flash; Emoji, GIF and Symbols with their search box are readable;
   the text typed in the search and label fields is dark on light.
5. Switching back to Windows default restores the native panel and its title
   row without restarting, and Win+. still opens Emoji.
6. Disabling the mod restores the native panel.
7. Paper and Neo Brutalism: arrow keys, Home, End, Page Up and Page Down, also
   while searching; deleting a clip; an odd and an even maximum.
8. The close button shows and closes the panel in every theme. OLED's thumbnails
   are gray, which the test renders can't show.
