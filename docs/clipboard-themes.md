# Win+V clipboard themes

Win+V Panel Tweaks 1.7.0 ships the theme engine with one theme, **Command**,
and one layout, **List**. The [mod's embedded readme](../mods/winv-panel-tweaks.wh.cpp)
describes the shipped behavior and settings. This page records the target
design and how the release keeps the native panel and its settings intact.

The other eight presets (Paper, Studio, Shelf, OLED, Terminal, Liquid Glass,
Neo Brutalism, Compact) and the Grid, Shelf and Split layouts stay on the
`feat/theme-concept-parity` branch until each passes its own release checks.

## Command

Keep search at the top and align shortcuts down the right edge. With search
enabled, type a few characters and press Enter to paste the first result.
Show pin and more actions on hover or keyboard focus. Move Clear all into the
overflow menu.

![Command concept with six compact rows and keyboard hints](theme-concepts/command.png)

The concept image is the acceptance target. The repository's
[test render](../images/winv-theme-command.png) is drawn in EdgeHTML with
Windows' clipboard styles and synthetic clips; it is not a screenshot of the
live panel.

The render matches the concept's structure: the search field with the "..."
button inside its right end and a rule under it, All and Pinned (with a pin
glyph) with an accent underline under the active tab, an accent bar at the
left of the selected row, a pin after a pinned clip's name, a tag for labeled
clips, `</>` for commands, lines for text, and the key hints. The rows and the
search field share the same left and right edges at any panel width and
scale. Known differences:

- Windows' own tab strip (Emoji, GIF, ...) stays above the search bar; the
  hidden tab row setting removes it.
- At the default panel height a row band can stay empty above the key hints,
  because the hints start where the last whole row ends (see below).
- An image row shows the image's name when Windows knows it, and its size
  otherwise; the concept shows the size.
- Row height, font sizes and the search caret follow Windows' panel scale and
  the Density setting rather than the concept's proportions.
- Windows' icon fonts have no angle-bracket code icon, so the command mark is
  the text `</>` in the code font.
- When the text would get less than four times its font size (about eight
  characters), or under twice its font size beside a hovered clip's "..." and
  Pin, the rows give way in steps: first the Alt chips go (Alt+1 to Alt+9 still
  paste), then padding, type icons and thumbnails shrink, then the icons and
  thumbnails go. At 50% panel width this starts at 100% clip size; at the
  default width and clip size the rows stay as above, and from 150% clip size
  the chips can go. At 50% width and 200% clip size a pinned clip still shows
  only about six characters.

Windows centers the clipboard list inside two wrappers and sizes it from the
panel width. Command overrides both so the list takes the header's margins;
the EdgeHTML suite checks the edges at 280, 360 and 540 px and at 1x and 1.5x
scale.

## Popups in a short panel

Every control of the four popups (clip menu, label editor, header menu, Theme
settings) stays inside the panel and can be focused and clicked at every valid
panel width and clip size; a popup taller than the panel scrolls.

The label editor is drawn over by Windows' own text box, which is placed once
at the label field; if the field moves, the editor closes rather than leave
that box behind. So the editor's popup itself never scrolls: the field stays
put and only the buttons under it scroll, Tab scrolls them to the focused
button, and a wheel over the popup never reaches the list. When the field and
a row of buttons would not fit, the "Edit label" heading and the hint are
hidden. Scrolling the list itself, outside the popup, still moves the clip
and closes the editor, as in the native panel.

A menu shows its focused item when it opens and when the focus moves; a wheel
scroll keeps the position the user scrolled to.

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
- While a theme is active the native "Emoji and more" title row is collapsed
  and the web page uses its space; Escape closes the panel. Windows default,
  disabling or unloading the mod restore it. Win+. still opens Emoji.

### Sizing with one-line rows

Command shows one line per clip, so "Minimum text lines" and "Maximum text
lines" apply only to Windows' native cards. "Maximum visible items" fits the
first visible Command rows, and "Minimum visible items" reserves missing rows
at Command's row height. The fitted height includes the key hints at the
bottom. When the panel is not fitted, the key hints start where the last whole
row ends instead of cutting a row in half; item fitting still counts only the
hints' own height, so the two do not feed each other. The page counts the native 32-DIP title row; while the theme has
collapsed that row, the native side leaves it out of the requested height.

## Theme settings

Choose **Clipboard theme** in Windhawk, save the settings and open Win+V.
Select "..." and then **Theme settings**. Click a setting to cycle through its
values or use Tab and Enter. Choose Custom under Accent to cycle each hex
digit. Apply saves the changed values for this theme and Windows account;
Escape or Cancel discards the draft. Reset to preset then Apply removes the
customizations.

| Control | Choices in 1.7.0 | What changes |
| --- | --- | --- |
| Layout | List | Arrangement. More layouts are added to this control as they are finished. |
| Appearance | System, Light, Dark, OLED | Base colors for text, surfaces and selection |
| Material | Solid, Translucent | Opacity of the clipboard surfaces |
| Accent | Preset, Windows, custom hex | Focus outline, active tab and selection |
| Density | Compact, Normal, Comfortable | Row height and padding within the user's panel size |
| Corner radius | Square, Soft, Round | Panel, row and menu corners |
| Animation | None, Fade, Slide, Spring | Transitions that leave input immediately available |

Saved options are bounded choice numbers plus an optional RGB value, checked
again before they reach the page. A saved choice this release lacks, such as
a Grid, Shelf or Split layout saved by a development build, reads as the
theme's default.

To add a layout later, append it to the Layout control in `installTheme`, add
its rows to the `data-layout` selectors in `paint`, and give it its own tests.

## Release verification

The automated checks are listed in [tests/README.md](../tests/README.md#clipboard-themes).
Before each release, check in the live panel:

1. Command with search on and off, keyboard navigation, pinned labels and
   quick-paste, at 100% and a larger display scale.
2. Maximum and minimum visible items with Command, with and without the
   hidden tab row.
3. Switching back to Windows default restores the native panel and its title
   row without restarting, and Win+. still opens Emoji.
4. Disabling the mod restores the native panel.
