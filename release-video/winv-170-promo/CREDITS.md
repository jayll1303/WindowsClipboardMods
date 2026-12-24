# Credits: Win+V Panel Tweaks 1.7.0 promo

## Music

| Title | Artist | Source | Licence |
| --- | --- | --- | --- |
| Swish Swed (Mixkit id 201) | Arulo | https://assets.mixkit.co/music/201/201.mp3, listed on https://mixkit.co/free-stock-music/ | Mixkit Stock Music Free License, https://mixkit.co/license/#musicFree |

- The licence allows use in YouTube videos, commercial or not, and asks for no attribution.
- It does not allow TV, radio, CDs, DVDs or video games, or publishing the track on its own.
- The film uses one unbroken excerpt, 16 s to 64 s of the track.
- Not verified: whether the track triggers a Content ID claim on YouTube. The licence page says to forward any claim to team@mixkit.co.

## Sound effects

All from Mixkit (https://mixkit.co/free-sound-effects/) under the Mixkit Sound Effects Free License, https://mixkit.co/license/#sfxFree. It allows YouTube and commercial use, and does not allow sharing the files themselves. Mixkit does not name an author for each effect.

| Title | Mixkit id | Times used | File |
| --- | --- | --- | --- |
| Fast small sweep transition | 166 | 3 | https://assets.mixkit.co/active_storage/sfx/166/166.wav |
| Short transition sweep | 175 | 1 | https://assets.mixkit.co/active_storage/sfx/175/175.wav |
| Deep heartbeat impact | 498 | 2 | https://assets.mixkit.co/active_storage/sfx/498/498.wav |
| Cinematic trailer riser | 790 | 1 | https://assets.mixkit.co/active_storage/sfx/790/790.wav |
| Glitch short | 1031 | 2 | https://assets.mixkit.co/active_storage/sfx/1031/1031.wav |
| Mouse click close | 1113 | 1 | https://assets.mixkit.co/active_storage/sfx/1113/1113.wav |
| Classic click | 1117 | 3 | https://assets.mixkit.co/active_storage/sfx/1117/1117.wav |
| Typewriter soft click | 1125 | 28 | https://assets.mixkit.co/active_storage/sfx/1125/1125.wav |
| Short wind swoosh | 1461 | 4 | https://assets.mixkit.co/active_storage/sfx/1461/1461.wav |
| Quick swoosh accent | 1464 | 2 | https://assets.mixkit.co/active_storage/sfx/1464/1464.wav |
| Flying fast swoosh | 1469 | 2 | https://assets.mixkit.co/active_storage/sfx/1469/1469.wav |
| Fast whoosh transition | 1490 | 3 | https://assets.mixkit.co/active_storage/sfx/1490/1490.wav |
| Cinematic whoosh fast transition | 1492 | 1 | https://assets.mixkit.co/active_storage/sfx/1492/1492.wav |
| Impact of a blow | 2150 | 8 | https://assets.mixkit.co/active_storage/sfx/2150/2150.wav |
| Soft quick punch | 2151 | 7 | https://assets.mixkit.co/active_storage/sfx/2151/2151.wav |
| Short bass hit | 2299 | 8 | https://assets.mixkit.co/active_storage/sfx/2299/2299.wav |
| Futuristic bass hit | 2303 | 5 | https://assets.mixkit.co/active_storage/sfx/2303/2303.wav |
| Single key type | 2533 | 19 | https://assets.mixkit.co/active_storage/sfx/2533/2533.wav |
| Hard single key press in a laptop | 2542 | 13 | https://assets.mixkit.co/active_storage/sfx/2542/2542.wav |
| Quick switch click | 2582 | 8 | https://assets.mixkit.co/active_storage/sfx/2582/2582.wav |
| On or off light switch tap | 2585 | 1 | https://assets.mixkit.co/active_storage/sfx/2585/2585.wav |
| Fast air transition sweep | 2637 | 3 | https://assets.mixkit.co/active_storage/sfx/2637/2637.wav |
| Explainer video pops whoosh light pop | 3005 | 8 | https://assets.mixkit.co/active_storage/sfx/3005/3005.wav |
| Fast transitions swoosh | 3115 | 4 | https://assets.mixkit.co/active_storage/sfx/3115/3115.wav |

The audio files are not in the repository, because the licences do not allow passing them on. To rebuild the mix, save the track as `assets/audio/mixkit-201-swish-swed.mp3` and each effect as `assets/audio/sfx/<id>.wav`.

## Type, code and pictures

- Archivo by Omnibus-Type, SIL Open Font License 1.1 (`assets/fonts/Archivo-OFL.txt`), https://fonts.google.com/specimen/Archivo
- Segoe UI, Segoe Fluent Icons, Consolas and Cascadia Mono are used from the Windows installation, as the panel itself does. No font files are included.
- GSAP, standard "no charge" licence, https://gsap.com/standard-license
- HyperFrames, used to render, https://github.com/heygen-com/hyperframes
- The clipboard picture (`assets/clip-image.svg`) was drawn for this film. All clipboard contents are made up.
- The panels are the mod's own page script and Windows' own panel styles, run in the repository's test page.

## Rebuild

Run these in this folder, on Windows:

1. `npm install`
2. Make the test page with `tests/run-scaling-tests.ps1 -Owner new` from the repository root, and copy the page it writes to `fixture/page.html`.
3. `node scripts/capture-panels.mjs`, then `node scripts/verify-panels.mjs` and `python scripts/diff-panels.py` to compare with the live page.
4. `python scripts/mix.py`
5. `node scripts/build.mjs`, then `npx hyperframes render -f 60 -q delivery -w 3 -o out/raw.mp4`
6. `ffmpeg -i out/raw.mp4 -i assets/audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart out/winv-panel-tweaks-1.7.0-promo.mp4`, because the renderer lowers the mix by almost 1 dB
7. `python scripts/check-film.py out/winv-panel-tweaks-1.7.0-promo.mp4`
8. `node scripts/thumb.mjs`
