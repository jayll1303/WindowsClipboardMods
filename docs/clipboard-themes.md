# Win+V clipboard themes

**Concept gallery.** These nine images are the target design. Each theme restyles the clipboard page to match its concept: a search bar with a "..." menu, All and Pinned tabs, a type icon or swatch per clip, Alt shortcut chips, and the preset's list, grid, shelf or split layout. A theme changes the look and layout only: Windows' tabs, the hidden-tab settings, panel and clip size, pinned labels, the pinned view, search and quick-paste keep working. Native rows, actions and pinning stay in place. File names and the site an image came from are read from Windows' clipboard data inside the panel. Site logos and syntax highlighting are not drawn; the mod uses type icons instead. See the [mod's embedded readme](../mods/winv-panel-tweaks.wh.cpp) for shipped behavior and settings.

Jump to [shared interactions](#what-stays-consistent), [Advanced theme settings](#advanced-theme-settings) or the [release checks](#release-verification).

| Preset | Best for | Main trade-off |
| --- | --- | --- |
| [Command](#command) | Finding text by typing or scanning | Long clips look similar when truncated |
| [Paper](#paper) | Recognizing a picture, color or snippet at a glance | Fewer items fit on a narrow display |
| [Studio](#studio) | Checking similar clips before pasting | The preview needs extra width |
| [Shelf](#shelf) | Picking a recent clip while keeping work visible above it | Long text wraps quickly |
| [OLED](#oled) | Spotting the active row in a dark room | Monochrome previews lose color cues |
| [Terminal](#terminal) | Scanning commands and URLs by type | Monospaced text takes more width |
| [Liquid Glass](#liquid-glass) | Keeping the desktop visible around clips | Busy backgrounds can reduce contrast |
| [Neo Brutalism](#neo-brutalism) | Recognizing clip types by bold shapes and colors | Heavy borders leave less room for text |
| [Compact](#compact) | Picking from nine numbered rows | Short previews can hide differences |

### Rendered examples

The test WebView renders each theme with Windows' installed clipboard styles, search and quick-paste enabled, and synthetic history at the default 360 x 440 panel size. Regenerate them with `tests\run-scaling-tests.ps1 -Gallery command,paper,studio,shelf,oled,terminal,glass,neo,compact -GalleryOut images`.

| Command | Paper | Studio |
| --- | --- | --- |
| ![Command list](../images/winv-theme-command.png) | ![Paper grid](../images/winv-theme-paper.png) | ![Studio split](../images/winv-theme-studio.png) |

| Shelf | OLED | Terminal |
| --- | --- | --- |
| ![Shelf cards](../images/winv-theme-shelf.png) | ![OLED list](../images/winv-theme-oled.png) | ![Terminal list](../images/winv-theme-terminal.png) |

| Liquid Glass | Neo Brutalism | Compact |
| --- | --- | --- |
| ![Liquid Glass list](../images/winv-theme-glass.png) | ![Neo Brutalism grid](../images/winv-theme-neo.png) | ![Compact list](../images/winv-theme-compact.png) |

## Command

Keep search at the top and align shortcuts down the right edge. With search enabled, type a few characters and press Enter to paste the first result. Show pin and more actions on hover or keyboard focus. Move Clear all into the overflow menu.

![Command with six compact rows and keyboard hints](theme-concepts/command.png)

## Paper

Arrange cards in two columns. Give each type a recognizable preview, such as a photo, color swatch with its hex value, or a code excerpt. Assign shortcuts left to right across each row. Keep the label readable even when the color or icon is unfamiliar.

![Paper with six cards on a warm background](theme-concepts/paper.png)

## Studio

Keep the list on the left. Moving the selection updates a large preview on the right without pasting. A user comparing two screenshots can check the details before pressing Enter. Show dimensions and file information only when available.

![Studio with a selected image and a large preview beside the list](theme-concepts/studio.png)

## Shelf

Place one horizontal row of cards near the bottom of the screen. Move left or right to browse, or click a card to paste. Keep the selected card in view when the row scrolls.

![Shelf with a horizontal strip of clips and a compact search field](theme-concepts/shelf.png)

## OLED

Use a pure black list with thin monochrome icons. Invert the selected row so the eye can follow keyboard navigation without an accent color. Keep hex values visible and preserve the original colors when pasting.

![OLED with a white selection bar on a black list](theme-concepts/oled.png)

## Terminal

Align short type labels, monospaced previews and shortcuts in three columns. The prompt filters history. Selecting a command such as `git status` pastes it as text and never executes it.

![Terminal with green type labels and a highlighted image row](theme-concepts/terminal.png)

## Liquid Glass

Keep the strongest reflections around the rim. Frost the area behind each label so the text remains readable over a busy desktop. Give the selected row a distinct outline even when transparency is off.

![Liquid Glass with a frosted panel and blue selection over a colorful desktop](theme-concepts/liquid-glass.png)

## Neo Brutalism

Use the Paper grid with heavy outlines, offset shadows and bold type. Reserve the top right of every tile for its shortcut. An extra inner frame marks the selected tile even when its background matches the accent.

![Neo Brutalism with six brightly colored tiles and black outlines](theme-concepts/neo-brutalism.png)

## Compact

Aim to show all nine quick-paste targets at once. Use a single line per clip, small icons and a fixed shortcut column. If the available height or text scale prevents nine rows from fitting, allow scrolling and keep the focused row visible at the user's chosen text size.

![Compact with nine single-line clips labeled Alt 1 through Alt 9](theme-concepts/compact.png)

## What stays consistent

- Keep Win+V for all clips and respect the configured pinned shortcut (Win+Alt+V by default). Preserve the user's search and quick-paste settings when switching themes.
- When quick-paste is enabled, Alt+1 through Alt+9 should follow the filtered order. The number on a clip must always paste that clip, including after switching to Pinned.
- Keep labeled clips masked in every preview until the user explicitly reveals the original. Paste the original content. A label provides visual discretion only.
- Support keyboard focus as well as hover. Keep selection visible at high display scaling. If a layout cannot fit, fall back to a compact list.
- Opening a clip's menu never moves the clips, their scroll position or their shortcut numbers. One menu serves every theme and takes the theme's colors, type and corners: a popup beside the "..." in lists and grids (flipping above the row near the bottom), a bar inside the card in Shelf and the preview area in Studio. Right-click opens it; Escape and a click elsewhere close it, and Escape in the label editor returns to the menu first. Windows has no undo for Delete, so the menu does not offer one.

**Planned: source app.** The concepts show the app a clip was copied from. Windows does not record it for most desktop apps (its history items carry no app name), so it would come from the mod's own process: note the clipboard owner's app name and copy time on each change, never the content, and match notes to clips by the time Windows copied them. A prototype worked on 2026-12-17 but was left out of this release.

Possible additions include Ctrl+P to toggle pinning, F2 to rename a pinned label, Ctrl+Enter for plain text, Delete to remove a clip and Space for a larger preview. Test these in list focus first. Typing in search or the label editor should continue to edit text.

## Advanced theme settings

Choose **Clipboard theme** in Windhawk, save the settings and open Win+V. Select "..." and then **Theme settings** to customize that preset. Click a setting to cycle through values or use Tab and Enter. Choose Custom under Accent to cycle each hex digit. Apply saves changes, including a reset. Escape discards the draft.

Theme settings opens a separate view with sample text. Studio's split needs 320 CSS pixels of available width and Grid needs 280; narrower panels use a list. Studio opens 180% wide and Shelf 200% wide and 70% high unless the panel size was changed. While a theme is active the "Emoji and more" title row is hidden and Escape closes the panel. Windows' Emoji, GIF, Kaomoji and other tabs stay, in the theme's colors, and follow the hide-tab settings. Translucent colors blend with the host surface. Native Acrylic blur remains a design goal.

Choose **Windows default** to restore native styling. The per-preset settings remain available if you switch back.

| Control | Choices | What changes |
| --- | --- | --- |
| Layout | List, Grid, Shelf, Split | Arrangement and arrow-key navigation |
| Appearance | System, Light, Dark, OLED | Base colors for text, surfaces and selection |
| Material | Solid, Translucent | Opacity of the clipboard surfaces |
| Accent | Preset, Windows, custom hex | Focus outline, active tab and selection |
| Density | Compact, Normal, Comfortable | Padding and gaps within the user's panel size |
| Corner radius | Square, Soft, Round | Panel, row and card corners |
| Animation | None, Fade, Slide, Spring | Transitions that leave input immediately available |

For example, start with **Studio**, set Appearance to **Light**, Density to **Compact** and Accent to **Windows**. The preview stays on the right. Changing Layout to **List** removes the preview while keeping those three choices.

### Preview, save and reset

1. Preview changes using sample clips so the settings screen never exposes clipboard history. **Cancel** discards the draft.
2. **Apply** saves only the changed values for this preset. Switching to Paper and back should restore the customized Studio view. Search, shortcuts, pinned labels and panel sizing remain independent of presets.
3. **Reset to preset** clears the active preset's overrides. Switching to **Windows default** keeps saved customizations available for later.

### How settings combine

Start with the preset's typography, icons, borders and control defaults. Apply the user's overrides, then respect Windows accessibility preferences and available space. A temporary fallback should leave the saved choices intact.

- Use system contrast colors in high contrast mode. Keep a visible focus outline if a custom accent blends into the background.
- Use solid surfaces when transparency is disabled or unavailable. Disable transitions when Windows animations are off.
- If Split cannot fit, show the list and preserve the selected clip. Restore Split when space returns. If the host cannot support a themed view, restore the native panel.

## Release verification

1. **Command first, then OLED, Terminal and Compact.** Test styling the existing list and restoring the native appearance. Check search on and off, keyboard navigation, pinned labels and quick-paste. Verify all nine shortcuts with Compact at multiple display scales.
2. **Paper, Neo Brutalism and Shelf.** Validate grid and horizontal navigation separately. Check that resizing, scrolling and filtering keep keyboard focus, shortcut numbers and paste targets aligned. Ship each layout independently when it passes.
3. **Studio.** Verify that selection changes can update a preview without modifying the clipboard or exposing masked text. Test narrow screens and missing image metadata before enabling the second pane.

4. **Liquid Glass.** Compare light, dark and busy wallpapers. Verify the opaque fallback with transparency turned off.
5. **Advanced.** Test the Studio example above across a restart. Check Cancel, Apply and Reset, then confirm that a temporary accessibility or layout fallback preserves saved choices.

For each release, check that switching back to the native view restores normal Win+V behavior and that Win+. still opens emoji. The two shortcuts share a Windows panel.
