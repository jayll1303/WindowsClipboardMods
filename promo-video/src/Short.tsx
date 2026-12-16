import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Series,
  spring,
  useVideoConfig,
} from 'remotion';
import {Soundtrack} from './components/Soundtrack';
import {Backdrop, ThemeProvider, useTheme} from './themes';
import {SearchScene} from './components/SearchScene';
import {usePacedFrame} from './pace';
import {sceneTimings} from './timing';
import {Badge, Headline, Kicker, Subline, useEnter, useSceneFade} from './components/Text';
import {ClipboardItemSpec, visibleCards, WinVPanel} from './components/WinVPanel';
import {clipboardItems, FPS, PANEL_HEIGHT, PANEL_WIDTH, TabId} from './theme';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Scene: React.FC<{children: React.ReactNode}> = ({children}) => {
  const opacity = useSceneFade(6);
  return <AbsoluteFill style={{opacity}}>{children}</AbsoluteFill>;
};

// Text block in the top part of the frame, kept clear of the Shorts UI.
const Top: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div
    style={{
      position: 'absolute',
      top: 165,
      left: 70,
      right: 70,
      display: 'flex',
      flexDirection: 'column',
      gap: 20,
      alignItems: 'center',
    }}
  >
    {children}
  </div>
);

const Hook: React.FC = () => {
  const frame = usePacedFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 14}});
  return (
    <Scene>
      <Top>
        <Headline size={92} align="center">
          Win+V only shows
        </Headline>
        <Headline delay={8} size={92} align="center" accent>
          3 clipboard items?
        </Headline>
      </Top>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: 300}}>
        <div style={{transform: `scale(${interpolate(pop, [0, 1], [1.2, 2])})`, opacity: pop}}>
          <WinVPanel stock width={PANEL_WIDTH} height={PANEL_HEIGHT} />
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const Taller: React.FC = () => {
  const frame = usePacedFrame();
  const tHeight = interpolate(frame, [30, 130], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const tScale = interpolate(frame, [145, 225], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const height = interpolate(tHeight, [0, 1], [PANEL_HEIGHT, PANEL_HEIGHT * 1.9]);
  const itemScale = interpolate(tScale, [0, 1], [1, 0.76]);
  return (
    <Scene>
      <Top>
        <Headline size={80} align="center">
          Taller panel &amp; compact items
        </Headline>
        <Badge align="center" delay={16} size={42}>
          {visibleCards(height, itemScale)} items visible · {Math.round(itemScale * 100)}% scale
        </Badge>
      </Top>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 520}}>
        <div style={{transform: 'scale(1.55)', transformOrigin: 'top center'}}>
          <WinVPanel width={PANEL_WIDTH} height={height} itemScale={itemScale} showPinnedButton />
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const HIDE: TabId[] = ['gif', 'kaomoji', 'symbols', 'emoji', 'recent'];

const Tabs: React.FC = () => {
  const frame = usePacedFrame();
  const {fps} = useVideoConfig();
  const visibility: Partial<Record<TabId, number>> = {};
  HIDE.forEach((id, i) => {
    visibility[id] =
      1 - spring({frame: frame - (35 + i * 26), fps, config: {damping: 200}, durationInFrames: 14});
  });
  return (
    <Scene>
      <Top>
        <Headline size={84} align="center">
          Hide tabs you
        </Headline>
        <Headline delay={6} size={84} align="center" accent>
          never use
        </Headline>
      </Top>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: 220}}>
        <div style={{transform: 'scale(2.2)'}}>
          <WinVPanel width={PANEL_WIDTH} height={PANEL_HEIGHT} tabVisibility={visibility} />
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const Pinned: React.FC = () => {
  const frame = usePacedFrame();
  const {fps} = useVideoConfig();
  const pinnedOnly = frame > 65;
  const fullLabel = 'Staging API Key';
  const isEditing = frame >= 155 && frame < 260;
  const hasLabel = frame >= 260;
  const menuProgress =
    frame >= 95 && frame < 155
      ? spring({frame: frame - 95, fps, config: {damping: 18}, durationInFrames: 22})
      : 0;
  const typedLen = Math.round(interpolate(frame, [168, 240], [0, fullLabel.length], clamp));

  const items: ClipboardItemSpec[] = [
    {text: clipboardItems[0], pinned: false},
    {
      text: 'demo_api_9f8a7b6c5d4e3f2a1b0c9d8e',
      pinned: true,
      menuProgress,
      highlightPencil: frame >= 125 && frame < 155 ? 1 : 0,
      editing: isEditing,
      draftLabel: fullLabel.slice(0, typedLen),
      label: hasLabel ? fullLabel : undefined,
    },
    {text: clipboardItems[2], pinned: false},
    {text: 'https://windhawk.net/mods/winv-panel-tweaks', pinned: true, label: hasLabel ? 'Windhawk Mod' : undefined},
    {text: 'ssh deploy@prod-cluster.internal', pinned: true, label: hasLabel ? 'Prod SSH' : undefined},
  ];

  return (
    <Scene>
      <Top>
        <Headline size={80} align="center">
          Pinned view &amp; labels
        </Headline>
        <Badge align="center" delay={14} size={42}>
          {hasLabel ? 'Preview masked · Pastes original' : 'Win+Alt+V → Pinned only'}
        </Badge>
      </Top>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: 240}}>
        <div style={{transform: 'scale(2.15)'}}>
          <WinVPanel
            width={PANEL_WIDTH}
            height={PANEL_HEIGHT}
            tabVisibility={{gif: 0, kaomoji: 0}}
            showPinnedButton
            pinnedOnly={pinnedOnly}
            highlightPinnedButton={frame > 40 && frame < 110 ? 1 : 0}
            items={items}
          />
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const PrivateCopy: React.FC = () => {
  const frame = usePacedFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: frame - 70, fps, config: {damping: 16}, durationInFrames: 24});

  const items: ClipboardItemSpec[] = [
    ...(frame > 65
      ? [
          {
            text: 'https://docs.windhawk.net/private-session-link',
            pinned: false,
            enter,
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
      <Top>
        <Headline size={78} align="center">
          Keep private browser copies
        </Headline>
        <Badge align="center" delay={14} size={40}>
          Optional · Local history only
        </Badge>
      </Top>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: 240}}>
        <div style={{transform: 'scale(2.15)'}}>
          <WinVPanel
            width={PANEL_WIDTH}
            height={PANEL_HEIGHT}
            tabVisibility={{gif: 0, kaomoji: 0}}
            showPinnedButton
            items={items}
          />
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
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 34, padding: 70}}>
        <Kicker size={34}>Free Windhawk mod · v1.4.0</Kicker>
        <div
          style={{
            fontFamily: theme.fontDisplay,
            fontWeight: theme.displayWeight,
            fontSize: 132,
            lineHeight: 1.05,
            textAlign: 'center',
            letterSpacing: theme.displayTracking,
            color: theme.text,
            textShadow: theme.textShadow,
            opacity: p,
            transform: `scale(${interpolate(p, [0, 1], [0.9, 1])})`,
          }}
        >
          Win+V Panel Tweaks
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center'}}>
          <Badge align="center" delay={10} size={38}>Search &amp; quick-paste with Alt+1–9</Badge>
          <Badge align="center" delay={18} size={38}>Resize &amp; scale clipboard items</Badge>
          <Badge align="center" delay={26} size={38}>Pinned view, Win+Alt+V &amp; labels</Badge>
          <Badge align="center" delay={34} size={38}>Optional private browser copies</Badge>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const HowTo: React.FC = () => {
  const theme = useTheme();
  return (
    <Scene>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 34, padding: 80}}>
        <Headline size={84} align="center">
          Get it
        </Headline>
        {[
          '1. Install Windhawk',
          '2. Explore → "Win+V Panel Tweaks"',
          '3. Install & tweak your panel',
        ].map((line, i) => (
          <div
            key={line}
            style={{
              ...useEnter(10 + i * 12),
              fontFamily: theme.fontUi,
              fontSize: 50,
              fontWeight: 600,
              color: theme.text,
              ...theme.surface,
              padding: '24px 40px',
              width: '100%',
              boxSizing: 'border-box',
            }}
          >
            {line}
          </div>
        ))}
        <Subline delay={50} size={40} align="center">
          Follow for more Windows tweaks
        </Subline>
      </AbsoluteFill>
    </Scene>
  );
};

const SCENE_COMPONENTS: Record<string, React.FC> = {
  hook: Hook,
  taller: Taller,
  search: SearchScene,
  tabs: Tabs,
  pinned: Pinned,
  privateCopy: PrivateCopy,
  title: Title,
  howto: HowTo,
};

export const Short: React.FC<{themeId: string}> = ({themeId}) => (
  <ThemeProvider themeId={themeId}>
    <AbsoluteFill>
      <Backdrop />
      <Series>
        {sceneTimings('short').map((scene) => {
          const Scene = SCENE_COMPONENTS[scene.id];
          return (
            <Series.Sequence key={scene.id} durationInFrames={scene.frames} premountFor={FPS}>
              <Scene />
            </Series.Sequence>
          );
        })}
      </Series>
      <Soundtrack video="short" />
    </AbsoluteFill>
  </ThemeProvider>
);
