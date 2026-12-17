# Win+V clipboard themes

**Design proposal.** These four mockups explore how people find and paste a clip. The images are illustrative. Layout support in the Windows XAML flyout still needs testing. See the [mod's embedded readme](../mods/winv-panel-tweaks.wh.cpp) for shipped behavior and settings.

| Preset | Best for | Main trade-off |
| --- | --- | --- |
| Command | Finding text by typing or scanning | Long clips look similar when truncated |
| Paper | Recognizing a picture, color or snippet at a glance | Fewer items fit on a narrow display |
| Studio | Checking similar clips before pasting | The preview needs extra width |
| Shelf | Picking a recent clip while keeping work visible above it | Long text wraps quickly |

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

## What stays consistent

- Keep Win+V for all clips and respect the configured pinned shortcut (Win+Alt+V by default). Preserve the user's search and quick-paste settings when switching themes.
- When quick-paste is enabled, Alt+1 through Alt+9 should follow the filtered order. The number on a clip must always paste that clip, including after switching to Pinned.
- Keep labeled clips masked in every preview until the user explicitly reveals the original. Paste the original content. A label provides visual discretion only.
- Support keyboard focus as well as hover. Keep selection visible at high display scaling. If a layout cannot fit, fall back to a compact list.

Possible additions include Ctrl+P to toggle pinning, F2 to rename a pinned label, Ctrl+Enter for plain text, Delete to remove a clip and Space for a larger preview. Test these in list focus first. Typing in search or the label editor should continue to edit text.

## Presets and customization

Start with a single preset picker. Keep layout independent of appearance so someone can use the Studio preview with a light palette. Optional controls could cover system or custom accent, density, corner radius and motion (none, fade, slide or spring).

Other directions to explore are **OLED** for a black background, **Terminal** for a monospaced list, **Liquid Glass** for translucency, **Neo Brutalism** for bold outlines and **Compact** for nine tightly spaced rows.

## Suggested rollout

1. **Command first.** Test styling the existing list and restoring the native appearance. Check search on and off, keyboard navigation, pinned labels and quick-paste before shipping an opt-in preset.
2. **Paper and Shelf.** Validate grid and horizontal navigation separately. Check that resizing, scrolling and filtering keep keyboard focus, shortcut numbers and paste targets aligned. Ship each layout independently when it passes.
3. **Studio.** Verify that selection changes can update a preview without modifying the clipboard or exposing masked text. Test narrow screens and missing image metadata before enabling the second pane.

For each release, check that switching back to the native view restores normal Win+V behavior and that Win+. still opens emoji. The two shortcuts share a Windows panel.
