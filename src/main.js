// Deterministic 1080x1920 30fps Canvas 2D Motion Graphics Entry Point
// Exposes window.setTime(t) for frame-accurate Playwright capture.

import { renderTimelineScene } from './scenes.js';
import { drawSyncedCaptions } from './captions.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d', { alpha: false });

let captionsData = null;
let manualMode = false;
let currentTime = 0;

function renderAt(t) {
  currentTime = Math.max(0, Number(t) || 0);
  ctx.clearRect(0, 0, 1080, 1920);
  renderTimelineScene(ctx, currentTime);
  drawSyncedCaptions(ctx, captionsData, currentTime);
}

// Deterministic frame hook called by Playwright
window.setTime = (t) => {
  manualMode = true;
  renderAt(t);
};

window.getDuration = () => captionsData?.duration ?? 74.2095;

async function boot() {
  try {
    const res = await fetch('./captions.json', { cache: 'no-store' });
    if (res.ok) {
      captionsData = await res.json();
    }
  } catch (err) {
    console.warn('Could not fetch captions.json via HTTP, awaiting injection if file://', err);
  }

  if (document.fonts) {
    try {
      await Promise.race([
        Promise.all([
          document.fonts.load("900 56px 'Inter'"),
          document.fonts.load("700 56px 'Caveat'"),
          document.fonts.load("700 22px 'JetBrains Mono'"),
          document.fonts.ready,
        ]),
        new Promise((resolve) => setTimeout(resolve, 3500)),
      ]);
    } catch (_) {}
  }

  renderAt(0);
  window.__READY__ = true;

  // Live preview playback loop only when opened interactively in browser (disabled immediately on window.setTime)
  const params = new URLSearchParams(window.location.search);
  if (!params.has('headless')) {
    const startWall = performance.now();
    const tick = (now) => {
      if (manualMode) return;
      const dur = window.getDuration();
      const elapsed = ((now - startWall) / 1000) % dur;
      renderAt(elapsed);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

window.injectCaptions = (data) => {
  captionsData = data;
  renderAt(currentTime);
};

boot();
