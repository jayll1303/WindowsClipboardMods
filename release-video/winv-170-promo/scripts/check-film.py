"""Measures the finished film: python scripts/check-film.py out/film.mp4
Prints streams, loudness, and how far each main hit in the sound sits from its beat."""
import subprocess, sys, json, re, numpy as np
f = sys.argv[1]
print(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,profile,width,height,pix_fmt,r_frame_rate,nb_frames,duration,sample_rate,channels,bit_rate,color_space:format=duration,size', '-of', 'compact', f], capture_output=True, text=True).stdout)
head = open(f, 'rb').read(200000); print('faststart', head.find(b'moov') > 0)
r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print(re.findall(r'(?:I|LRA|Peak):\s+-?[\d.]+ \w+', r[r.rindex('Summary'):]))
SR = 48000
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
hop = 48; e = np.sqrt((a[:len(a) // hop * hop].reshape(-1, hop) ** 2).mean(1))
for t in (1.5, 2.5, 3.25, 4, 10.5, 14.2, 24, 26, 28, 30.5, 32, 36, 40, 44, 48):
    c = int(t * 1000); w = e[c - 40:c + 120]
    print(f'{t:6.2f} s  within 6 dB of the hit\'s top at {int(np.argmax(w > w.max() / 2)) - 40:+d} ms')
s = e.copy(); q = np.where(20 * np.log10(s + 1e-9) < -50)[0] * hop / SR
print('quiet below -50 dB:', [(round(g[0], 2), round(g[-1], 2)) for g in np.split(q, np.where(np.diff(q) > .02)[0] + 1) if len(g)])
