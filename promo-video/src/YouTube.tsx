import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Series,
  spring,
  useVideoConfig,
} from 'remotion';
import {SettingsCard} from './components/SettingsCard';
import {Soundtrack} from './components/Soundtrack';
import {Backdrop, ThemeProvider, useTheme} from './themes';
import {SearchScene} from './components/SearchScene';
import {usePacedFrame} from './pace';
import {sceneTimings} from './timing';
import {Badge, Headline, Kicker, Subline, useEnter, useSceneFade} from './components/Text';
import {ClipboardItemSpec, emojiPerRow, visibleCards, WinVPanel} from './components/WinVPanel';
import {clipboardItems, FPS, PANEL_HEIGHT, PANEL_WIDTH, TabId} from './theme';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Scene: React.FC<{children: React.ReactNode}> = ({children}) => {
  const opacity = useSceneFade(6);
  return <AbsoluteFill style={{opacity}}>{children}</AbsoluteFill>;
};

const Scaled: React.FC<{scale: number; children: React.ReactNode}> = ({scale, children}) => (
  <div style={{transform: `scale(${scale})`, transformOrigin: 'center center'}}>{children}</div>
);

const Hook: React.FC = () => {
  const frame = usePacedFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 14}});
  return (
    <Scene>
      <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', padding: '0 140px', gap: 120}}>
        <div style={{transform: `scale(${interpolate(pop, [0, 1], [0.85, 1.6])})`, opacity: pop, marginLeft: 120}}>
          <WinVPanel stock width={PANEL_WIDTH} height={PANEL_HEIGHT} />
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 24, marginLeft: 200}}>
          <Kicker delay={10}>Windows 11 · Win+V</Kicker>
          <Headline delay={18} size={76}>
            Your clipboard keeps 25 items.
          </Headline>
          <Headline delay={60} size={76} accent>
            Win+V shows 3.
          </Headline>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const Problem: React.FC = () => {
  const frame = usePacedFrame();
  const tabsGlow = interpolate(frame, [30, 50, 170, 190], [0, 1, 1, 0], clamp);
  const listGlow = interpolate(frame, [200, 220, 360, 380], [0, 1, 1, 0], clamp);
  return (
    <Scene>
      <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', padding: '0 140px'}}>
        <div style={{marginLeft: 120}}>
          <Scaled scale={1.6}>
            <WinVPanel
              width={PANEL_WIDTH}
              height={PANEL_HEIGHT}
              highlightTabs={tabsGlow}
              stock
              highlightList={listGlow}
            />
          </Scaled>
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 28, marginLeft: 260, width: 760}}>
          {frame < 195 ? (
            <>
              <Kicker delay={30}>Crowded</Kicker>
              <Headline delay={36} size={68}>
                Six tabs on top.
              </Headline>
              <Subline delay={70}>
                Emoji, GIF, kaomoji, symbols, most used… when all you wanted was what you copied.
              </Subline>
            </>
          ) : (
            <>
              <Kicker delay={200}>Cramped</Kicker>
              <Headline delay={206} size={68}>
                A 360 × 400 window.
              </Headline>
              <Subline delay={240}>
                Everything you copied earlier is a scroll away, and the panel can't be resized.
              </Subline>
            </>
          )}
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const Title: React.FC = () => {
  const theme = useTheme();
  const frame = usePacedFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 16}});
  return (
    <Scene>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 28}}>
        <Kicker delay={4} size={26}>
          A free Windhawk mod · v1.4.0
        </Kicker>
        <div
          style={{
            fontFamily: theme.fontDisplay,
            fontWeight: theme.displayWeight,
            fontSize: 132,
            letterSpacing: theme.displayTracking,
            color: theme.text,
            textShadow: theme.textShadow,
            transform: `scale(${interpolate(p, [0, 1], [0.9, 1])})`,
            opacity: p,
          }}
        >
          Win+V Panel Tweaks
        </div>
        <div style={{display: 'flex', gap: 20, marginTop: 10, flexWrap: 'wrap', justifyContent: 'center'}}>
          <Badge delay={12}>Search &amp; Alt+1–9</Badge>
          <Badge delay={20}>Resize &amp; scale items</Badge>
          <Badge delay={28}>Hide unused tabs</Badge>
          <Badge delay={36}>Pinned &amp; labels</Badge>
          <Badge delay={44}>Private browser copies</Badge>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const HeightScene: React.FC = () => {
  const frame = usePacedFrame();
  const {fps} = useVideoConfig();
  const t = interpolate(frame, [90, 210], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const percent = interpolate(t, [0, 1], [100, 200]);
  const height = (PANEL_HEIGHT * percent) / 100;
  const shown = visibleCards(height);
  return (
    <Scene>
      <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', padding: '0 120px', gap: 90}}>
        <div style={{display: 'flex', flexDirection: 'column', gap: 26, width: 560}}>
          <Kicker delay={6}>Panel size</Kicker>
          <Headline delay={12} size={64}>
            Make it taller. See more history.
          </Headline>
          <div style={{...useEnter(30), zoom: 1.35, transformOrigin: 'left top'}}>
            <SettingsCard
              rows={[
                {kind: 'number', label: 'Panel width (%)', value: 100},
                {kind: 'number', label: 'Panel height (%)', value: percent, active: frame > 70},
                {kind: 'toggle', label: 'Scale content with the panel', on: 0},
              ]}
            />
          </div>
          <Badge delay={60}>
            {shown} entries visible{frame > 230 ? ` (was ${visibleCards(PANEL_HEIGHT)})` : ''}
          </Badge>
          {frame > 300 ? (
            <Subline delay={300}>Items keep their normal size. The panel just shows more of them.</Subline>
          ) : null}
        </div>
        <div style={{height: 900, display: 'flex', alignItems: 'center', marginLeft: 120}}>
          <div style={{transform: `scale(1.15)`, opacity: spring({frame: frame - 20, fps, config: {damping: 200}})}}>
            <WinVPanel width={PANEL_WIDTH} height={height} />
          </div>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const WidthScene: React.FC = () => {
  const frame = usePacedFrame();
  const t = interpolate(frame, [70, 170], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const percent = interpolate(t, [0, 1], [100, 150]);
  const width = (PANEL_WIDTH * percent) / 100;
  return (
    <Scene>
      <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', padding: '0 120px', gap: 90}}>
        <div style={{display: 'flex', flexDirection: 'column', gap: 26, width: 560}}>
          <Kicker delay={6}>Width works too</Kicker>
          <Headline delay={12} size={64}>
            Wider panel, more emoji per row.
          </Headline>
          <div style={{...useEnter(30), zoom: 1.35, transformOrigin: 'left top'}}>
            <SettingsCard
              rows={[
                {kind: 'number', label: 'Panel width (%)', value: percent, active: frame > 50},
                {kind: 'number', label: 'Panel height (%)', value: 100},
              ]}
            />
          </div>
          <Badge delay={60}>{emojiPerRow(width)} emoji per row</Badge>
          <Subline delay={190}>Width and height go from 50% to 300%, each on its own.</Subline>
        </div>
        <div style={{marginLeft: 60}}>
          <Scaled scale={1.35}>
            <WinVPanel width={width} height={PANEL_HEIGHT} view="emoji" />
          </Scaled>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const ItemScaleScene: React.FC = () => {
  const frame = usePacedFrame();
  const {fps} = useVideoConfig();
  // Shrink item scale 100% -> 70%, then show scale content toggle
  const tShrink = interpolate(frame, [65, 190], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const itemPercent = interpolate(tShrink, [0, 1], [100, 70]);
  const itemScale = itemPercent / 100;
  const scaleToggle = spring({frame: frame - 350, fps, config: {damping: 200}, durationInFrames: 20});
  const contentScale = interpolate(scaleToggle, [0, 1], [1, 1.25]);
  const shown = visibleCards(PANEL_HEIGHT * 1.45, itemScale);

  return (
    <Scene>
      <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', padding: '0 120px', gap: 90}}>
        <div style={{display: 'flex', flexDirection: 'column', gap: 26, width: 580}}>
          <Kicker delay={6}>Clipboard item size</Kicker>
          <Headline delay={12} size={60}>
            Scale clipboard items without changing width.
          </Headline>
          <div style={{...useEnter(30), zoom: 1.32, transformOrigin: 'left top'}}>
            <SettingsCard
              rows={[
                {kind: 'number', label: 'Clipboard item size (%)', value: itemPercent, active: frame > 55 && frame < 330},
                {kind: 'toggle', label: 'Scale content with the panel', on: scaleToggle, active: frame >= 330},
              ]}
            />
          </div>
          <Badge delay={50}>
            {Math.round(itemPercent)}% scale · {shown} cards fit
          </Badge>
          <Subline delay={200}>
            Scales text, buttons and height from 50% to 200%, stacking cleanly with panel scaling.
          </Subline>
        </div>
        <div style={{marginLeft: 100}}>
          <Scaled scale={1.32}>
            <WinVPanel
              width={PANEL_WIDTH}
              height={PANEL_HEIGHT * 1.45}
              itemScale={itemScale}
              contentScale={contentScale}
              showPinnedButton
            />
          </Scaled>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const HIDE_ORDER: {id: TabId; label: string}[] = [
  {id: 'gif', label: 'Hide "GIF" tab'},
  {id: 'kaomoji', label: 'Hide "Kaomoji" tab'},
  {id: 'symbols', label: 'Hide "Symbols" tab'},
  {id: 'emoji', label: 'Hide "Emoji" tab'},
  {id: 'recent', label: 'Hide "Most recently used" tab'},
];

const TabsScene: React.FC = () => {
  const frame = usePacedFrame();
  const {fps} = useVideoConfig();
  const switches = HIDE_ORDER.map((tab, i) =>
    spring({frame: frame - (70 + i * 55), fps, config: {damping: 200}, durationInFrames: 18}),
  );
  const visibility: Partial<Record<TabId, number>> = {};
  HIDE_ORDER.forEach((tab, i) => {
    visibility[tab.id] = 1 - switches[i];
  });
  return (
    <Scene>
      <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', padding: '0 120px', gap: 90}}>
        <div style={{display: 'flex', flexDirection: 'column', gap: 26, width: 600}}>
          <Kicker delay={6}>Clean tab bar</Kicker>
          <Headline delay={12} size={64}>
            Hide the tabs you never use.
          </Headline>
          <div style={{...useEnter(30), zoom: 1.35, transformOrigin: 'left top'}}>
            <SettingsCard
              rows={HIDE_ORDER.map((tab, i) => ({
                kind: 'toggle' as const,
                label: tab.label,
                on: switches[i],
                active: frame > 60 + i * 55 && frame < 115 + i * 55,
              }))}
            />
          </div>
          {frame > 360 ? (
            <Subline delay={360}>Just the clipboard. Changes apply right away, and turning the mod off brings every tab back.</Subline>
          ) : null}
        </div>
        <div style={{marginLeft: 100}}>
          <Scaled scale={1.5}>
            <WinVPanel width={PANEL_WIDTH} height={PANEL_HEIGHT} tabVisibility={visibility} />
          </Scaled>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const PinnedScene: React.FC = () => {
  const frame = usePacedFrame();
  const pinnedOnly = frame > 145;
  const btnGlow = interpolate(frame, [90, 120, 180, 210], [0, 1, 1, 0], clamp);
  const hotkeyActive = frame > 240;

  const sampleItems: ClipboardItemSpec[] = [
    {text: clipboardItems[0], pinned: false},
    {text: 'https://windhawk.net/mods/winv-panel-tweaks', pinned: true},
    {text: clipboardItems[2], pinned: false},
    {text: 'ssh deploy@prod-cluster.internal', pinned: true},
    {text: clipboardItems[4], pinned: false},
    {text: 'Meeting link · meet.google.com/abc-defg-hij', pinned: true},
  ];

  return (
    <Scene>
      <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', padding: '0 120px', gap: 90}}>
        <div style={{display: 'flex', flexDirection: 'column', gap: 26, width: 580}}>
          <Kicker delay={6}>Pinned items</Kicker>
          <Headline delay={12} size={62}>
            Jump straight to pinned clips.
          </Headline>
          <div style={{...useEnter(28), zoom: 1.35, transformOrigin: 'left top'}}>
            <SettingsCard
              rows={[
                {kind: 'toggle', label: 'Pinned button', on: 1, active: !hotkeyActive && frame > 75},
                {kind: 'text', label: 'Shortcut', value: 'Win+Alt+V', active: hotkeyActive},
              ]}
            />
          </div>
          <div style={{display: 'flex', gap: 16, flexWrap: 'wrap'}}>
            <Badge delay={95}>{pinnedOnly ? 'Pinned only · Clear all hidden' : 'Click Pinned next to Clear all'}</Badge>
            {hotkeyActive ? <Badge delay={240}>Win+Alt+V anywhere</Badge> : null}
          </div>
          <Subline delay={160}>
            Click Pinned to filter instantly, or press Win+Alt+V from any app to open straight into pinned items.
          </Subline>
        </div>
        <div style={{marginLeft: 100}}>
          <Scaled scale={1.5}>
            <WinVPanel
              width={PANEL_WIDTH}
              height={PANEL_HEIGHT}
              tabVisibility={{gif: 0, kaomoji: 0}}
              showPinnedButton
              pinnedOnly={pinnedOnly}
              highlightPinnedButton={btnGlow}
              items={sampleItems}
            />
          </Scaled>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const LabelsScene: React.FC = () => {
  const frame = usePacedFrame();
  const {fps} = useVideoConfig();
  // Timeline (paced frames):
  // 0..90: raw secret token visible in full-width pinned card
  // 90..175: card smoothly slides left -> reveals Paste as text | Delete | Pencil; Pencil highlights
  // 175..320: inline editor types "Staging API Key"
  // 320..405: saved! Full-width card shows tag + "Staging API Key"
  // 405..480: card smoothly slides left -> reveals 4 tiles incl. Eye; Eye highlights & clicks
  // 480+: menu smoothly slides CLOSED -> full-width card displays the full original text again!
  const fullLabel = 'Staging API Key';
  const typedLen = Math.round(interpolate(frame, [195, 290], [0, fullLabel.length], clamp));
  const draftLabel = fullLabel.slice(0, typedLen);

  const isEditing = frame >= 175 && frame < 320;
  const hasLabel = frame >= 320;
  const showOriginal = frame >= 480;

  const pencilMenuProgress =
    frame >= 90 && frame < 175
      ? spring({frame: frame - 90, fps, config: {damping: 18}, durationInFrames: 24})
      : 0;

  const eyeOpen =
    frame >= 405
      ? spring({frame: frame - 405, fps, config: {damping: 18}, durationInFrames: 24})
      : 0;
  const eyeClose =
    frame >= 475
      ? spring({frame: frame - 475, fps, config: {damping: 18}, durationInFrames: 22})
      : 0;
  const eyeMenuProgress = Math.max(0, eyeOpen - eyeClose);

  const menuProgress = isEditing ? 0 : Math.max(pencilMenuProgress, eyeMenuProgress);

  const items: ClipboardItemSpec[] = [
    {
      text: 'demo_api_9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c',
      pinned: true,
      label: hasLabel ? fullLabel : undefined,
      showOriginal,
      menuProgress,
      highlightPencil: frame >= 132 && frame < 175 ? 1 : 0,
      highlightEye: frame >= 445 && frame < 480 ? 1 : 0,
      editing: isEditing,
      draftLabel,
    },
    {
      text: 'https://windhawk.net/mods/winv-panel-tweaks',
      pinned: true,
      label: 'Windhawk Mod Page',
    },
    {
      text: 'ssh deploy@prod-cluster.internal',
      pinned: true,
      label: 'Prod SSH',
    },
  ];

  const statusText = isEditing
    ? 'Type a custom label & press Enter'
    : showOriginal
      ? 'Full original text revealed · Menu closed'
      : hasLabel
        ? 'Masked preview · Pastes original text'
        : 'Open "..." menu → click the pencil icon';

  return (
    <Scene>
      <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', padding: '0 120px', gap: 90}}>
        <div style={{display: 'flex', flexDirection: 'column', gap: 26, width: 590}}>
          <Kicker delay={6}>Pinned item labels</Kicker>
          <Headline delay={12} size={62}>
            Label pinned previews without losing the original.
          </Headline>
          <Badge delay={24}>{statusText}</Badge>
          <Subline delay={60}>
            Mask long or sensitive pinned text with a clear label. Toggle the eye icon anytime to peek, while pasting always uses the full original clip.
          </Subline>
        </div>
        <div style={{marginLeft: 90}}>
          <Scaled scale={1.5}>
            <WinVPanel
              width={PANEL_WIDTH}
              height={PANEL_HEIGHT}
              tabVisibility={{gif: 0, kaomoji: 0}}
              showPinnedButton
              pinnedOnly
              items={items}
            />
          </Scaled>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const PrivateCopyScene: React.FC = () => {
  const frame = usePacedFrame();
  const {fps} = useVideoConfig();
  const toggleOn = spring({frame: frame - 120, fps, config: {damping: 200}, durationInFrames: 20});
  const copyEnter = spring({frame: frame - 185, fps, config: {damping: 16}, durationInFrames: 26});

  const items: ClipboardItemSpec[] = [
    ...(frame > 180
      ? [
          {
            text: 'https://docs.windhawk.net/private-session-link',
            pinned: false,
            enter: copyEnter,
            sourceBadge: 'Chrome Incognito / Edge InPrivate',
          },
        ]
      : []),
    {text: clipboardItems[0], pinned: false},
    {text: clipboardItems[1], pinned: true},
    {text: clipboardItems[2], pinned: false},
  ];

  return (
    <Scene>
      <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', padding: '0 120px', gap: 90}}>
        <div style={{display: 'flex', flexDirection: 'column', gap: 26, width: 600}}>
          <Kicker delay={6}>Private browser copies</Kicker>
          <Headline delay={12} size={60}>
            Keep Incognito &amp; InPrivate copies when you want them.
          </Headline>
          <div style={{...useEnter(28), zoom: 1.28, transformOrigin: 'left top'}}>
            <SettingsCard
              width={450}
              rows={[
                {
                  kind: 'toggle',
                  label: 'Include browser copies excluded from local history',
                  on: toggleOn,
                  active: frame > 90,
                },
              ]}
            />
          </div>
          <Subline delay={190}>
            Off by default. Overrides only Chrome &amp; Edge's local-history exclusion — cloud sync and confidential markers stay untouched.
          </Subline>
        </div>
        <div style={{marginLeft: 80}}>
          <Scaled scale={1.5}>
            <WinVPanel
              width={PANEL_WIDTH}
              height={PANEL_HEIGHT}
              tabVisibility={{gif: 0, kaomoji: 0}}
              showPinnedButton
              items={items}
            />
          </Scaled>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const Step: React.FC<{n: number; title: string; detail: string; delay: number}> = ({
  n,
  title,
  detail,
  delay,
}) => {
  const theme = useTheme();
  return (
    <div
      style={{
        ...useEnter(delay),
        ...theme.surface,
        width: 470,
        padding: 36,
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          background: theme.accent,
          fontFamily: theme.fontDisplay,
          fontWeight: 700,
          fontSize: 30,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
        }}
      >
        {n}
      </div>
      <div style={{fontFamily: theme.fontDisplay, fontWeight: theme.displayWeight, fontSize: 36, color: theme.text}}>
        {title}
      </div>
      <div style={{fontFamily: theme.fontUi, fontSize: 24, color: theme.textDim, lineHeight: 1.4}}>{detail}</div>
    </div>
  );
};

const Install: React.FC = () => (
  <Scene>
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 56}}>
      <Headline delay={4} size={68} align="center">
        Get it in a minute
      </Headline>
      <div style={{display: 'flex', gap: 36}}>
        <Step n={1} delay={20} title="Install Windhawk" detail="Free customization app for Windows, from windhawk.net" />
        <Step n={2} delay={45} title="Find the mod" detail={'Explore → search "Win+V Panel Tweaks" → Install'} />
        <Step n={3} delay={70} title="Tweak it" detail="Resize, scale items, hide tabs, pin & label in seconds" />
      </div>
    </AbsoluteFill>
  </Scene>
);

const Outro: React.FC = () => (
  <Scene>
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 30}}>
      <Headline delay={4} size={96} align="center">
        Win+V Panel Tweaks
      </Headline>
      <Subline delay={16} size={34} align="center">
        Free · Open source (MIT) · Tested on Windows 11 25H2
      </Subline>
      <Badge delay={30} size={30} align="center">
        windhawk.net/mods/winv-panel-tweaks
      </Badge>
      <Subline delay={60} size={30} align="center">
        Found it useful? Like and subscribe for more Windows tweaks.
      </Subline>
    </AbsoluteFill>
  </Scene>
);

const SCENE_COMPONENTS: Record<string, React.FC> = {
  hook: Hook,
  problem: Problem,
  title: Title,
  search: SearchScene,
  height: HeightScene,
  width: WidthScene,
  itemScale: ItemScaleScene,
  tabs: TabsScene,
  pinned: PinnedScene,
  labels: LabelsScene,
  privateCopy: PrivateCopyScene,
  install: Install,
  outro: Outro,
};

export const YouTube: React.FC<{themeId: string}> = ({themeId}) => (
  <ThemeProvider themeId={themeId}>
    <AbsoluteFill>
      <Backdrop />
      <Series>
        {sceneTimings('youtube').map((scene) => {
          const Scene = SCENE_COMPONENTS[scene.id];
          return (
            <Series.Sequence key={scene.id} durationInFrames={scene.frames} premountFor={FPS}>
              <Scene />
            </Series.Sequence>
          );
        })}
      </Series>
      <Soundtrack video="youtube" />
    </AbsoluteFill>
  </ThemeProvider>
);
