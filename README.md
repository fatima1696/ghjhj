# Handwriting vs. Typing — 2.5D Vector Motion Graphics Explainer (9:16, 30fps)

Editorial 2.5D layered vector motion-graphics explainer video (`1080x1920`, `30fps`) built from scratch with **HTML5 Canvas 2D & SVG `Path2D`** (zero 3D primitives) and rendered deterministically via **Playwright Chromium + FFmpeg** on GitHub Actions.

## Architecture & Pipeline

1. **Auto-Synced Word-Level Captions (`scripts/extract_captions.py`)**
   - Measures exact duration of `audio/voiceover.mp3` (`74.2095s`) via `ffprobe` for 1:1 audio-video sync.
   - Runs `faster-whisper` (`word_timestamps=True`) to generate `captions.json` with balanced 2–4 word top-third phrases.
2. **2.5D Layered Vector Engine (`src/`)**
   - `src/brain.js` — Multi-layer Bézier anatomical brain (frontal, parietal, occipital, temporal lobes, striated cerebellum, brainstem, cortical sulci/gyri folds, translucent skull X-ray, `MOVEMENT / TOUCH / SIGHT` glowing masks, and 10–20 cortical network nodes).
   - `src/character.js` — 2.5D illustrated researcher (side-profile, 256-sensor geodesic EEG cap, 3/4 front thinking/writing rig, and split-desk kids & adults) with 2-bone IK articulated sleeves and sculpted hands.
   - `src/props.js` — Multi-plane warm charcoal/mahogany study, emerald-green banker's lamp with volumetric amber cone & drifting dust motes, live spline-tracked ink writing, depressing QWERTY & macro mechanical key switch, and scrolling multi-channel EEG monitors.
   - `src/scenes.js` — Deterministic 10-beat motion timeline with whip-pan and zoom-blur transitions driven by `window.setTime(t)`.
   - `src/captions.js` — Bold top-third centered sans-serif captions with active-word gold scale/color highlight.
3. **Deterministic Renderer & CI (`render.js`, `.github/workflows/render.yml`)**
   - `npm run captions` — Extract `captions.json` from `audio/voiceover.mp3`.
   - `npm run preview` — Render the 5 verification PNGs (`t = 4, 15, 28, 45, 65`) into `preview/`.
   - `npm run render` — Stream 30fps lossless PNG frames from Playwright Chromium directly into FFmpeg (`-c:v libx264 -crf 16 -pix_fmt yuv420p -r 30`) muxed with `audio/voiceover.mp3` into `output.mp4`.
