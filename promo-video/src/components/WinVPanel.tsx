import React from 'react';
import {clipboardItems, emojiGrid, panelFont as font, TabId, tabIds} from '../theme';
import {useTheme} from '../themes';

// Colors of the real panel in each Windows theme.
const palettes = {
  dark: {
    panel: 'rgba(36,36,40,0.97)',
    text: '#ffffff',
    textDim: 'rgba(255,255,255,0.72)',
    card: 'rgba(255,255,255,0.06)',
    cardBorder: 'rgba(255,255,255,0.05)',
    selected: 'rgba(255,255,255,0.9)',
    button: 'rgba(255,255,255,0.08)',
    scrollbar: 'rgba(255,255,255,0.3)',
    accent: '#4cc2ff',
    inputBg: 'rgba(20,20,24,0.92)',
    menuBg: 'rgba(46,46,52,0.98)',
  },
  light: {
    panel: 'rgba(249,249,249,0.98)',
    text: '#1a1a1a',
    textDim: 'rgba(0,0,0,0.62)',
    card: '#ffffff',
    cardBorder: 'rgba(0,0,0,0.08)',
    selected: 'rgba(0,0,0,0.85)',
    button: 'rgba(0,0,0,0.05)',
    scrollbar: 'rgba(0,0,0,0.3)',
    accent: '#005fb8',
    inputBg: '#f3f3f3',
    menuBg: '#ffffff',
  },
};
type Palette = (typeof palettes)['dark'];

export type ClipboardItemSpec = {
  text: string;
  pinned?: boolean;
  label?: string;
  showOriginal?: boolean;
  /** 0..1 slide progress for opening the "..." secondary action tiles. */
  menuProgress?: number;
  highlightPencil?: number;
  highlightEye?: number;
  editing?: boolean;
  draftLabel?: string;
  /** 0..1 entrance animation for newly copied items (e.g. private browser copy). */
  enter?: number;
  /** Subtle badge pill (e.g. "Incognito") for demo clarity. */
  sourceBadge?: string;
};

// A recreation of the Windows 11 Win+V panel, in display-scaled pixels.
export type WinVPanelProps = {
  width: number;
  height: number;
  /** The Windows baseline before the mod is installed. */
  stock?: boolean;
  /** An empty string shows the focused search box. Undefined leaves it off. */
  search?: string;
  caret?: boolean;
  shortcut?: number;
  view?: 'clipboard' | 'emoji';
  tabVisibility?: Partial<Record<TabId, number>>;
  contentScale?: number;
  /** Scales clipboard item text, buttons and height independently (0.5..2.0). */
  itemScale?: number;
  highlightTabs?: number;
  highlightList?: number;
  /** Shows the "Pinned" button next to "Clear all". */
  showPinnedButton?: boolean;
  /** When true, hides "Clear all", highlights "Pinned", and shows only pinned items. */
  pinnedOnly?: boolean;
  highlightPinnedButton?: number;
  /** Optional custom clipboard entries; defaults to sample clipboardItems. */
  items?: ClipboardItemSpec[];
};

const ROW_TITLE = 32;
const ROW_TABS = 52;
const ROW_HEADER = 44;
export const CARD_HEIGHT = 78;
export const CARD_GAP = 10;

const TabGlyph: React.FC<{id: TabId}> = ({id}) => {
  const icon = (glyph: string) => (
    <span style={{fontFamily: font.icons, fontSize: 18}}>{glyph}</span>
  );
  switch (id) {
    case 'recent':
      return icon('');
    case 'emoji':
      return icon('');
    case 'gif':
      return (
        <span
          style={{
            fontSize: 9,
            fontWeight: 700,
            border: '1.5px solid currentColor',
            borderRadius: 3,
            padding: '1px 3px',
          }}
        >
          GIF
        </span>
      );
    case 'kaomoji':
      return <span style={{fontSize: 14, fontWeight: 600}}>;-)</span>;
    case 'symbols':
      return <span style={{fontSize: 17}}>Ω</span>;
    case 'clipboard':
      return icon('');
  }
};

const ClipboardCard: React.FC<{
  item: ClipboardItemSpec;
  number?: number;
  pressed: boolean;
  selected: boolean;
  color: Palette;
  itemScale: number;
}> = ({item, number, pressed, selected, color, itemScale}) => {
  const h = CARD_HEIGHT * itemScale;
  const enter = item.enter ?? 1;
  const showLabel = Boolean(item.label) && !item.showOriginal;
  const mp = item.editing ? 0 : Math.max(0, Math.min(1, item.menuProgress ?? 0));
  const menuOpen = mp > 0.01;
  const actionCount = item.label ? 4 : 3;
  // Mirrors real Windows 11 Win+V: action cells slide in smoothly from the right
  // and push the card content left while leaving a strip with "..." and pin visible.
  const tileWidth = Math.round((item.label ? 56 : 66) * itemScale);
  const actionsWidth = actionCount * tileWidth * mp;

  return (
    <div
      style={{
        height: item.editing ? Math.round(92 * itemScale) : h * enter,
        opacity: enter,
        transform: `translateY(${(1 - enter) * -14}px)`,
        flexShrink: 0,
        borderRadius: 6,
        background: menuOpen ? 'transparent' : pressed ? `${color.accent}1c` : color.card,
        border:
          selected && !menuOpen
            ? `2px solid ${pressed ? color.accent : color.selected}`
            : menuOpen
              ? 'none'
              : `1px solid ${color.cardBorder}`,
        boxSizing: 'border-box',
        padding: item.editing
          ? `${Math.round(10 * itemScale)}px ${Math.round(12 * itemScale)}px`
          : menuOpen
            ? 0
            : `${Math.round(10 * itemScale)}px ${Math.round(12 * itemScale)}px`,
        display: 'flex',
        gap: menuOpen ? Math.round(4 * itemScale * mp) : Math.round(8 * itemScale),
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {item.editing ? (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: Math.round(8 * itemScale),
          }}
        >
          {/* Fluent textbox with 2px accent bottom focus bar */}
          <div
            style={{
              background: color.inputBg,
              border: `1px solid ${color.cardBorder}`,
              borderBottom: `2px solid ${color.accent}`,
              borderRadius: 4,
              height: Math.round(30 * itemScale),
              padding: `0 ${Math.round(8 * itemScale)}px`,
              fontSize: 13 * itemScale,
              color: color.text,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <span>{item.draftLabel ?? ''}</span>
            <span
              style={{
                display: 'inline-block',
                width: 1.5,
                height: 14 * itemScale,
                background: color.accent,
                marginLeft: 1,
              }}
            />
          </div>
          {/* Button row: Clear on far left (if existing), Cancel + Save on right */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: Math.round(6 * itemScale),
              fontSize: 11 * itemScale,
            }}
          >
            <span
              style={{
                marginRight: 'auto',
                padding: `${Math.round(4 * itemScale)}px ${Math.round(10 * itemScale)}px`,
                borderRadius: 4,
                background: color.button,
                border: `1px solid ${color.cardBorder}`,
                color: color.textDim,
              }}
            >
              Clear
            </span>
            <span
              style={{
                padding: `${Math.round(4 * itemScale)}px ${Math.round(10 * itemScale)}px`,
                borderRadius: 4,
                background: color.button,
                border: `1px solid ${color.cardBorder}`,
                color: color.text,
              }}
            >
              Cancel
            </span>
            <span
              style={{
                padding: `${Math.round(4 * itemScale)}px ${Math.round(12 * itemScale)}px`,
                borderRadius: 4,
                background: color.accent,
                color: '#ffffff',
                fontWeight: 600,
              }}
            >
              Save
            </span>
          </div>
        </div>
      ) : menuOpen ? (
        <>
          {/* Left slid-over card strip with clipped text + "..." and pin icon */}
          <div
            style={{
              flex: 1,
              minWidth: 0,
              height: '100%',
              borderRadius: 6,
              background: color.card,
              border: `1px solid ${color.cardBorder}`,
              boxSizing: 'border-box',
              padding: `${Math.round(10 * itemScale)}px ${Math.round(10 * itemScale)}px`,
              display: 'flex',
              alignItems: 'stretch',
              gap: Math.round(6 * itemScale),
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                flex: 1,
                minWidth: 0,
                fontSize: 13 * itemScale,
                lineHeight: `${18 * itemScale}px`,
                color: color.text,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
              }}
            >
              {showLabel ? item.label : item.text}
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontFamily: font.icons,
                fontSize: 12 * itemScale,
                color: color.textDim,
                flexShrink: 0,
              }}
            >
              <span>{''}</span>
              <span style={{color: item.pinned ? color.accent : color.textDim}}>
                {item.pinned ? '' : ''}
              </span>
            </div>
          </div>

          {/* Square full-height secondary action tiles sliding smoothly in from the right */}
          <div
            style={{
              width: actionsWidth,
              flexShrink: 0,
              height: '100%',
              display: 'flex',
              gap: Math.round(3 * itemScale),
              opacity: Math.min(1, mp * 1.4),
              transform: `translateX(${(1 - mp) * 20}px)`,
              overflow: 'hidden',
            }}
          >
            {/* Native: Paste as text */}
            <div
              style={{
                flex: 1,
                borderRadius: 6,
                background: color.card,
                border:
                  !item.highlightPencil && !item.highlightEye
                    ? `2px solid ${color.selected}`
                    : `1px solid ${color.cardBorder}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: font.icons,
                fontSize: 16 * itemScale,
                color: color.text,
              }}
            >
              {''}
            </div>
            {/* Native: Delete */}
            <div
              style={{
                flex: 1,
                borderRadius: 6,
                background: color.card,
                border: `1px solid ${color.cardBorder}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: font.icons,
                fontSize: 16 * itemScale,
                color: color.text,
              }}
            >
              {''}
            </div>
            {/* Mod action: Pencil (Label / Edit label) */}
            <div
              style={{
                flex: 1,
                borderRadius: 6,
                background: item.highlightPencil ? `${color.accent}24` : color.card,
                border: item.highlightPencil
                  ? `2px solid ${color.accent}`
                  : `1px solid ${color.cardBorder}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: font.icons,
                fontSize: 16 * itemScale,
                color: item.highlightPencil ? color.accent : color.text,
              }}
            >
              {''}
            </div>
            {/* Mod action: Eye (Reveal / Mask original text — only when labeled) */}
            {item.label ? (
              <div
                style={{
                  flex: 1,
                  borderRadius: 6,
                  background: item.highlightEye ? `${color.accent}24` : color.card,
                  border: item.highlightEye
                    ? `2px solid ${color.accent}`
                    : `1px solid ${color.cardBorder}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: font.icons,
                  fontSize: 16 * itemScale,
                  color: item.highlightEye ? color.accent : color.text,
                }}
              >
                {''}
              </div>
            ) : null}
          </div>
        </>
      ) : (
        <>
          {number !== undefined && (
            <span style={{
              flex: '0 0 18px', height: 18, boxSizing: 'border-box', marginLeft: -4,
              display: 'grid', placeItems: 'center', fontSize: 11, fontWeight: 600,
              color: pressed ? color.panel : color.textDim, borderRadius: 4,
              background: pressed ? color.accent : color.button,
              border: `1px solid ${pressed ? 'transparent' : color.scrollbar}`,
            }}>{number}</span>
          )}
          <div
            style={{
              flex: 1,
              fontSize: 13 * itemScale,
              lineHeight: `${18 * itemScale}px`,
              color: color.text,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            {showLabel ? (
              <div
                style={{
                  overflow: 'hidden',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                }}
              >
                <span
                  style={{
                    fontFamily: font.icons,
                    fontSize: 12 * itemScale,
                    color: color.textDim,
                    marginRight: Math.round(6 * itemScale),
                  }}
                >
                  {''}
                </span>
                <span>{item.label}</span>
              </div>
            ) : (
              <div
                style={{
                  overflow: 'hidden',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                }}
              >
                {item.text}
              </div>
            )}
            {item.sourceBadge ? (
              <span
                style={{
                  alignSelf: 'flex-start',
                  fontSize: 10 * itemScale,
                  fontWeight: 600,
                  padding: '1px 6px',
                  borderRadius: 4,
                  background: `${color.accent}24`,
                  border: `1px solid ${color.accent}77`,
                  color: color.accent,
                }}
              >
                {item.sourceBadge}
              </span>
            ) : null}
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontFamily: font.icons,
              fontSize: 12 * itemScale,
              color: color.textDim,
            }}
          >
            <span>{''}</span>
            <span style={{color: item.pinned ? color.accent : color.textDim}}>
              {item.pinned ? '' : ''}
            </span>
          </div>
        </>
      )}
    </div>
  );
};

export const WinVPanel: React.FC<WinVPanelProps> = ({
  width,
  height,
  stock = false,
  search,
  caret = true,
  shortcut,
  view = 'clipboard',
  tabVisibility = {},
  contentScale = 1,
  itemScale = 1,
  highlightTabs = 0,
  highlightList = 0,
  showPinnedButton = !stock,
  pinnedOnly = false,
  highlightPinnedButton = 0,
  items,
}) => {
  const theme = useTheme();
  const color = palettes[theme.panelMode];
  const innerWidth = width / contentScale;
  const innerHeight = height / contentScale;
  const searching = view === 'clipboard' && search !== undefined;
  const listHeight = innerHeight - ROW_TITLE - ROW_TABS - ROW_HEADER - (searching ? 42 : 0);
  const selectedTab: TabId = view === 'emoji' ? 'emoji' : 'clipboard';

  const resolvedItems: ClipboardItemSpec[] = items
    ? items
    : clipboardItems.map((text, i) => ({text, pinned: i === 1 || i === 4 || i === 7}));
  const query = search?.toLowerCase() ?? '';
  const visibleItems = resolvedItems.filter((it) =>
    (!pinnedOnly || it.pinned) &&
    (!query || it.text.toLowerCase().includes(query) || it.label?.toLowerCase().includes(query)),
  );

  return (
    <div
      style={{
        width,
        height,
        borderRadius: theme.panelFrame.borderRadius,
        background: color.panel,
        border: theme.panelFrame.border,
        boxShadow: theme.panelFrame.boxShadow,
        overflow: 'hidden',
        fontFamily: font.ui,
        color: color.text,
        position: 'relative',
      }}
    >
      <div
        style={{
          width: innerWidth,
          height: innerHeight,
          transform: `scale(${contentScale})`,
          transformOrigin: 'top left',
        }}
      >
        {/* Title row */}
        <div
          style={{
            height: ROW_TITLE,
            display: 'flex',
            alignItems: 'center',
            padding: '0 14px',
            fontSize: 12,
            justifyContent: 'space-between',
          }}
        >
          <span>Emoji and more</span>
          <span style={{fontFamily: font.icons, fontSize: 11}}>{''}</span>
        </div>

        {/* Tabs */}
        <div
          style={{
            height: ROW_TABS,
            display: 'flex',
            alignItems: 'center',
            padding: '0 12px',
            position: 'relative',
            borderRadius: 6,
            margin: '0 4px',
            boxShadow: highlightTabs
              ? `0 0 0 ${2 * highlightTabs}px ${theme.accent}, 0 0 ${24 * highlightTabs}px ${theme.accent}`
              : undefined,
          }}
        >
          {tabIds.map((id) => {
            const v = tabVisibility[id] ?? 1;
            const selected = id === selectedTab;
            return (
              <div
                key={id}
                style={{
                  width: 41 * v,
                  height: 40,
                  opacity: v,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: selected ? color.text : color.textDim,
                  position: 'relative',
                }}
              >
                <TabGlyph id={id} />
                {selected ? (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 2,
                      width: 16,
                      height: 3,
                      borderRadius: 2,
                      background: color.accent,
                    }}
                  />
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Section header */}
        <div
          style={{
            height: ROW_HEADER,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 16px',
          }}
        >
          <span style={{fontSize: 14}}>{view === 'emoji' ? 'Most used' : 'Clipboard'}</span>
          {view === 'clipboard' ? (
            <div style={{display: 'flex', alignItems: 'center', gap: 6}}>
              {showPinnedButton ? (
                <span
                  style={{
                    fontSize: 12,
                    padding: '4px 10px',
                    borderRadius: 4,
                    background: pinnedOnly ? color.accent : color.button,
                    border: highlightPinnedButton && !pinnedOnly
                      ? `1.5px solid ${color.accent}`
                      : '1.5px solid transparent',
                    color: pinnedOnly ? (theme.panelMode === 'dark' ? '#0b1018' : '#ffffff') : color.text,
                    fontWeight: pinnedOnly ? 600 : 400,
                    boxShadow: highlightPinnedButton
                      ? `0 0 ${16 * highlightPinnedButton}px ${color.accent}`
                      : undefined,
                  }}
                >
                  Pinned
                </span>
              ) : null}
              {!pinnedOnly ? (
                <span
                  style={{
                    fontSize: 12,
                    padding: '4px 10px',
                    borderRadius: 4,
                    background: color.button,
                  }}
                >
                  Clear all
                </span>
              ) : null}
            </div>
          ) : null}
        </div>

        {searching && (
          <div style={{
            display: 'flex', alignItems: 'center', boxSizing: 'border-box',
            margin: '8px 16px 4px', padding: '0 8px 0 10px', height: 30, borderRadius: 4,
            background: color.inputBg, border: `1px solid ${color.scrollbar}`,
            borderBottom: `2px solid ${color.accent}`, fontSize: 14,
          }}>
            <span style={{fontFamily: font.icons, fontSize: 13, marginRight: 8, color: color.textDim}}>{'\uE721'}</span>
            {search}
            <span style={{height: 16, width: 1, opacity: caret ? 1 : 0, background: color.text}} />
            {!search && <span style={{color: color.textDim}}>Search clipboard...</span>}
            {search && <span style={{marginLeft: 'auto', fontFamily: font.icons, fontSize: 11}}>{'\uE711'}</span>}
          </div>
        )}

        {/* Content */}
        <div
          style={{
            height: listHeight,
            overflow: 'hidden',
            padding: '0 16px',
            position: 'relative',
            boxShadow: highlightList
              ? `inset 0 -${60 * highlightList}px 40px -30px rgba(255,90,90,${0.5 * highlightList})`
              : undefined,
          }}
        >
          {view === 'clipboard' ? (
            <div style={{display: 'flex', flexDirection: 'column', gap: Math.round(CARD_GAP * itemScale)}}>
              {visibleItems.map((item, i) => (
                <ClipboardCard
                  key={i}
                  item={item}
                  number={!stock && i < 9 ? i + 1 : undefined}
                  pressed={shortcut === i + 1}
                  selected={shortcut === i + 1 || (!searching && !shortcut && i === 0)}
                  color={color}
                  itemScale={itemScale}
                />
              ))}
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                fontFamily: font.emoji,
                fontSize: 22,
              }}
            >
              {emojiGrid.map((e, i) => (
                <div
                  key={i}
                  style={{
                    width: 41,
                    height: 41,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {e}
                </div>
              ))}
            </div>
          )}
          {/* Scrollbar */}
          <div
            style={{
              display: view === 'clipboard' && visibleItems.length * (CARD_HEIGHT + CARD_GAP) * itemScale <= listHeight ? 'none' : 'block',
              position: 'absolute',
              right: 4,
              top: 4,
              width: 3,
              height: Math.max(40, listHeight * 0.4),
              borderRadius: 2,
              background: color.scrollbar,
            }}
          />
        </div>
      </div>
    </div>
  );
};

// How many clipboard cards are fully visible at a given panel height & item scale.
export const visibleCards = (height: number, itemScale = 1) =>
  Math.floor(
    (height - ROW_TITLE - ROW_TABS - ROW_HEADER + CARD_GAP * itemScale) /
      ((CARD_HEIGHT + CARD_GAP) * itemScale),
  );

// How many emoji fit in one row at a given panel width.
export const emojiPerRow = (width: number) => Math.floor((width - 32) / 41);
