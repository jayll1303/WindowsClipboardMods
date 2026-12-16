import React from 'react';
import {useTheme} from '../themes';
import {WinVPanel} from './WinVPanel';

const meetingLink = 'https://meet.example.com/design';
const items = [
  {text: 'Send the slides by Friday'},
  {text: 'Team meeting at 3:30 PM'},
  {text: 'Brand color • #005FB8', pinned: true},
  {text: meetingLink},
  {text: 'Sketches for the next sprint'},
];

export const SearchDemo: React.FC<{seconds: number; portrait: boolean}> = ({
  seconds: t, portrait,
}) => {
  const theme = useTheme();
  const [enable, typing, hold, tap, release] = portrait
    ? [1.15, 2.15, 3.32, 3.94, 5.12]
    : [1.85, 5.15, 8.85, 9.55, 10.6];
  const ease = (start: number, duration: number) => {
    const u = Math.max(0, Math.min(1, (t - start) / duration));
    return u * u * (3 - 2 * u);
  };
  const toggle = ease(enable - 0.15, 0.3);
  const enabled = toggle >= 0.5;
  const query = 'meet'.slice(0, Math.max(0, Math.floor((t - typing) / 0.16) + 1));
  const pressed = t >= tap && t < release;
  const quick = ease(hold - 0.52, 0.4);
  const paste = ease(release, 0.34);
  const intro = ease(0, 0.4);
  const {text: ink, textDim: dim, accent} = theme;
  const surface = theme.panelMode === 'light' ? '#ffffffed' : '#192430f5';
  const rule = theme.panelMode === 'light' ? '#10233826' : '#9cceff47';
  const card = {
    background: surface, border: '1px solid ' + rule, borderRadius: 18,
    boxShadow: '0 12px 36px #06172624', boxSizing: 'border-box' as const,
  };
  const key = (label: string, down: boolean) => (
    <span style={{
      ...card, display: 'inline-grid', placeItems: 'center', padding: '0 31px',
      height: 92, fontSize: 46, fontWeight: 600, borderRadius: 14,
      color: down ? (theme.panelMode === 'light' ? '#fff' : '#091b2c') : ink,
      background: down ? accent : surface, transform: 'translateY(' + (down ? 6 : 0) + 'px)',
      boxShadow: '0 ' + (down ? 2 : 8) + 'px 0 ' + rule,
    }}>{label}</span>
  );
  const centerX = portrait ? 540 : 1396;
  const centerY = portrait ? 1110 : 540;
  const panelScale = (portrait ? 2.15 : 1.88) * (0.96 + intro * 0.04 + quick * 0.035 - paste * 0.09);
  return (
    <div style={{position: 'absolute', inset: 0, color: ink, fontFamily: theme.fontUi}}>
      <div style={{
        position: 'absolute', top: portrait ? 150 : 279, left: portrait ? 65 : 144,
        width: portrait ? 950 : 820, textAlign: portrait ? 'center' : 'left',
        transform: 'translateY(' + (1 - intro) * 30 + 'px)', opacity: intro,
      }}>
        <div style={{fontSize: portrait ? 32 : 26, fontWeight: 700, color: accent, letterSpacing: 3}}>
          {quick > 0.5 ? 'QUICK-PASTE  ·  ALT+1–9' : 'NEW IN v1.4.0'}
        </div>
        <div style={{
          marginTop: 20, fontSize: portrait ? 82 : 92, fontWeight: 700, lineHeight: 1.06,
          fontFamily: theme.fontDisplay, letterSpacing: -3,
        }}>
          Find it. <span style={{color: accent}}>Paste it.</span>
        </div>
        <div style={{position: 'relative', margin: portrait ? '42px auto' : '48px 0', width: 720}}>
          <div style={{opacity: 1 - quick, transform: 'translateY(' + (-quick * 24) + 'px)'}}>
            <div style={{...card, display: 'flex', alignItems: 'center', padding: '25px 32px', gap: 20}}>
              <span style={{fontSize: 35, fontWeight: 600, marginRight: 'auto'}}>Clipboard search box</span>
              <span style={{fontSize: 29, color: dim}}>{enabled ? 'On' : 'Off'}</span>
              <div style={{width: 82, padding: 5, boxSizing: 'border-box', borderRadius: 25,
                border: '2px solid ' + (enabled ? accent : dim), background: enabled ? accent : 'transparent'}}>
                <div style={{width: 29, height: 29, background: enabled ? surface : dim, borderRadius: '50%',
                  transform: 'translateX(' + 39 * toggle + 'px)'}} />
              </div>
            </div>
            <div style={{color: dim, fontSize: portrait ? 34 : 32, marginTop: 26, lineHeight: 1.35}}>
              {t < enable + 0.55 ? 'Off by default in Windhawk' : query ? 'Search previews and pinned labels.' : 'Open Win+V and start typing.'}
            </div>
          </div>
          <div style={{position: 'absolute', inset: 0, opacity: quick, transform: 'translateY(' + (1 - quick) * 24 + 'px)'}}>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: portrait ? 'center' : 'flex-start', gap: 25}}>
              {key('Alt', t >= hold && t < release)}
              <span style={{fontSize: 40, color: dim}}>+</span>
              {key('2', pressed)}
              <span style={{fontSize: portrait ? 36 : 34, fontWeight: 600, color: accent, marginLeft: 14}}>
                {t >= release ? 'Link pasted' : 'Meeting link'}
              </span>
            </div>
            <div style={{fontSize: portrait ? 36 : 33, marginTop: 36, color: dim}}>
              {t < release ? 'Release Alt to paste the second match.' : 'Quick-paste works without search, too.'}
            </div>
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', left: centerX, top: centerY, opacity: 1 - paste,
        transform: 'translate(-50%, -50%) scale(' + panelScale + ')'}}>
        <WinVPanel width={360} height={460} items={items} itemScale={0.82}
          tabVisibility={{gif: 0, kaomoji: 0}} search={enabled ? query : undefined}
          caret={t >= typing && t < typing + 0.75 || Math.floor(t * 2.2) % 2 === 0}
          shortcut={pressed ? 2 : undefined} />
      </div>
      <div style={{
        ...card, position: 'absolute', width: portrait ? 842 : 760, left: centerX, top: centerY,
        transform: 'translate(-50%, -50%) translateY(' + (1 - paste) * 55 + 'px)', opacity: paste,
        overflow: 'hidden', fontSize: portrait ? 44 : 39,
      }}>
        <div style={{padding: '26px 38px', borderBottom: '1px solid ' + rule, color: dim, fontSize: 30, fontWeight: 600}}>
          Design team · Draft
        </div>
        <div style={{padding: '42px 38px 60px', lineHeight: 1.55}}>
          See you at 3:30!<br />
          <span style={{color: accent}}>{meetingLink}</span>
          <span style={{borderRight: '3px solid ' + ink, opacity: Math.floor((t - release) * 2) % 2 ? 0 : 1}} />
        </div>
      </div>
    </div>
  );
};
