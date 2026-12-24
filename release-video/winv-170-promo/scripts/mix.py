"""Builds assets/audio/mix.wav: one unbroken stretch of the track (16 s to 64 s, so
its drop at 40 s lands on film second 24) and effects placed by their measured
peak. Run from the project folder; needs numpy and ffmpeg."""
import subprocess, glob, json, re, numpy as np
SR, DUR = 48000, 50.0; N = int(SR * DUR); START = 16.0
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).astype(np.float64)
db = lambda g: 10 ** (g / 20)
music = load('assets/audio/mixkit-201-swish-swed.mp3')[int(START * SR):][:N].copy()
# Level: lift the breakdown a little, leave a gap before the drop, end on a bar.
pts = [(0, 0), (7.98, 0), (8.02, 4), (23.70, 4), (23.74, -70), (23.97, -70), (23.985, 0), (48.0, 0), (48.45, -9), (49.6, -70), (50, -70)]
t = np.arange(N) / SR; music *= db(np.interp(t, *zip(*pts)))[:, None]
bank = {}
def sfx(i):
    if i not in bank:
        x = load(glob.glob(f'assets/audio/sfx/{i}.*')[0]); a = np.abs(x).max(1); x = x / a.max()
        bank[i] = (x, int(np.argmax(a)), int(np.argmax(a > .1 * a.max())))
    return bank[i]
fx = np.zeros((N, 2)); hits = []
def put(at, i, gain, pan=0.0, on=False, length=None):
    x, peak, onset = sfx(i); x = x.copy(); s = int(at * SR) - (onset if on else peak)
    if length: n = min(len(x), int(length * SR)); x = x[:n]; x[-2400:] *= np.linspace(1, 0, 2400)[:, None]
    if s < 0: x = x[-s:]; s = 0
    x = x[:max(0, N - s)] * db(gain) * np.array([min(1, 1 - pan), min(1, 1 + pan)])
    fx[s:s + len(x)] += x; hits.append((round(at, 3), i))
KEYS = [2533, 2542, 2534]
def key(at, gain=-7, pan=0.0): put(at, KEYS[len(hits) % 2], gain, pan, on=True, length=.3)
# Hook
put(0, 2299, -5, on=True); key(.02, -8); key(.5, -8); put(1.5, 2303, -7, on=True); put(1.5, 166, -13)
put(2.5, 2150, -5); put(2.5, 1461, -14); put(3.25, 2299, -7, on=True); put(3.27, 1031, -13, on=True, length=.5)
# Name
put(4, 2303, -5, on=True); put(4.5, 2151, -5); put(5, 2150, -4); put(5.5, 3005, -9); put(6.02, 1469, -11)
for k in range(8): put(6.25 + k * .2, 1125, -16 - (k % 2) * 3, .3)
put(7, 2151, -10)
# Search
put(8, 2637, -16)
for k, at in enumerate((8.5, 8.75, 9.0)): put(at, KEYS[k % 2], -5, -.3 + k * .15, on=True, length=.35)
put(9.75, 3115, -15); put(10.5, 2542, -4, on=True); put(10.52, 2150, -8); put(10.55, 1464, -12)
# Quick-paste
put(12, 1490, -13, -.2); put(12.5, 2542, -4, -.1, on=True); put(13.5, 2533, -5, .2, on=True); put(14, 2582, -8, on=True)
put(14.2, 1492, -10); put(14.22, 2299, -5, on=True)
# Pins and labels
put(16, 3115, -12); put(16.5, 2533, -7, -.3, on=True, length=.2); put(16.62, 2542, -6, -.1, on=True); put(16.75, 2533, -5, .1, on=True, length=.3); put(16.76, 2151, -8)
put(17.75, 175, -14)
for n in range(9): put(18.375 + n * .095, KEYS[n % 3 % 2], -11 - (n % 3), .2, on=True, length=.12)
put(19.5, 1113, -5, .2, on=True); put(19.53, 3005, -13)
# Fit
put(20, 2637, -13)
for at in (20.25, 20.5, 20.75): put(at, 2582, -10, -.3, on=True, length=.2)
put(21, 166, -13); put(21.48, 1461, -11, .3); put(22, 3005, -10); put(22.25, 3005, -9); put(22.5, 3005, -8)
put(23.1, 3115, -9); put(23.22, 2151, -5); put(23.72, 790, -11)
# The drop and Command
put(24, 2303, -3, on=True); put(24, 2299, -4, on=True); put(24.02, 1143 if glob.glob('assets/audio/sfx/1143.*') else 498, -9, on=True, length=2)
put(25, 2585, -4, .2, on=True)
for k, i in enumerate((2151, 2150, 2151, 2150)): put(26 + k * .5, i, -7); put(26.02 + k * .5, (1464, 3115, 166, 1461)[k], -14)
# Compact
put(28, 1490, -10, -.3); put(28, 2150, -6)
for k in range(3): put(28.75 + k * .25, 1125, -11, -.3)
put(29.6, 2637, -10); put(30.5, 2299, -5, on=True); put(30.5, 3005, -8)
# Terminal
put(32, 2303, -5, on=True); put(32.02, 1031, -11, on=True, length=.5)
for k in range(1, 6): put(32.2 + k * .2, 1125, -13, .3)
for k in range(7): put(33.5 + k * .25, KEYS[k % 2], -9, on=True, length=.2)
# Pick one, three at once
put(36, 2299, -5, on=True)
for k in range(1, 8): put(36 + k * .25, (1117, 2582)[k % 2], -9, (-.3, 0, .3)[k % 3], on=True, length=.2)
put(38.1, 1469, -11); put(38.1, 2150, -7)
for k, at in enumerate((38.75, 39, 39.25)): put(at, KEYS[k % 2], -5, (k - 1) * .3, on=True, length=.3)
# Settings
put(40, 2299, -6, on=True)
for k in range(12): put(40.3 + k * .125, 1125, -15 - (k % 2) * 3, .4)
put(42.08, 1461, -10); put(42.1, 2151, -5)
# End card
put(44, 2303, -5, on=True); put(44.25, 2542, -4, -.3, on=True); put(44.5, 2533, -4, -.1, on=True); put(44.77, 2150, -5); put(45.2, 1490, -13, .4); put(45.75, 3005, -9); put(46.25, 3005, -11)
put(48, 498, -5, on=True); put(48, 2299, -6, on=True)
mix = music * db(-3) + fx
raw = 'out/mix-raw.wav'; enc = ['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-']
subprocess.run(enc + ['-c:a', 'pcm_f32le', raw], input=mix.astype(np.float32).tobytes(), check=True)
def measure(p, af='anull'):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', af + ',ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    e = e[e.rindex('Summary'):]; return float(re.search(r'I:\s+(-?[\d.]+)', e)[1]), float(re.search(r'Peak:\s+(-?[\d.]+)', e)[1]), float(re.search(r'LRA:\s+(-?[\d.]+)', e)[1])
gain = -14 - measure(raw)[0]
chain = lambda g: f'volume={g:.2f}dB,aresample=192000,alimiter=limit=0.82:attack=2:release=60:level=false,aresample=48000'
for _ in range(3): got = measure(raw, chain(gain)); gain += -14 - got[0]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', chain(gain), '-c:a', 'pcm_s24le', '-ar', '48000', 'assets/audio/mix.wav'], check=True)
json.dump(hits, open('out/hits.json', 'w')); print('gain %.1f dB; LUFS %.1f, true peak %.1f dBTP, LRA %.1f;' % (gain, *measure('assets/audio/mix.wav')), len(hits), 'effects')
