// Deterministic 1080x1920 30fps Playwright Chromium + FFmpeg Renderer
async function launchChromium() {
  const launchArgs = [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-gpu-vsync',
    '--font-render-hinting=none',
  ];
  try {
    return await chromium.launch({ headless: true, args: launchArgs });
  } catch (err) {
    for (const channel of ['chrome', 'msedge']) {
      try {
        console.log(`[render] Bundled Chromium not found locally; falling back to channel="${channel}"`);
        return await chromium.launch({ headless: true, channel, args: launchArgs });
      } catch (_) {}
    }
    throw err;
  }
}
//   node render.js --preview            -> renders 5 preview PNGs (t = 4, 15, 28, 45, 65)
//   node render.js                      -> renders full 30fps video muxed 1:1 with audio/voiceover.mp3 into output.mp4

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const WIDTH = 1080;
const HEIGHT = 1920;
const FPS = 30;
const AUDIO_PATH = path.join(__dirname, 'audio', 'voiceover.mp3');
const OUTPUT_PATH = path.join(__dirname, 'output.mp4');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

function startStaticServer(rootDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const relPath = urlPath === '/' ? '/index.html' : urlPath;
      const safePath = path.normalize(path.join(rootDir, relPath));
      if (!safePath.startsWith(rootDir)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      fs.readFile(safePath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        const ext = path.extname(safePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        res.end(data);
      });
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function measureAudioDuration(audioFile) {
  if (!fs.existsSync(audioFile)) {
    throw new Error(`Missing required audio file: ${audioFile}`);
  }
  const out = execFileSync(
    'ffprobe',
    [
      '-v', 'error',
      '-show_entries', 'format=duration',
      '-of', 'default=noprint_wrappers=1:nokey=1',
      audioFile,
    ],
    { encoding: 'utf8' }
  ).trim();
  const duration = parseFloat(out);
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error(`Invalid audio duration from ffprobe: "${out}"`);
  }
  return duration;
}

async function renderPreviewFrames(page, timestamps) {
  const previewDir = path.join(__dirname, 'preview');
  fs.mkdirSync(previewDir, { recursive: true });

  for (const t of timestamps) {
    await page.evaluate((timeSec) => window.setTime(timeSec), t);
    const label = String(t).replace('.', '_').padStart(2, '0');
    const outPath = path.join(previewDir, `preview_t${label}.png`);
    await page.screenshot({ path: outPath, type: 'png' });
    console.log(`[preview] Saved ${outPath} (t = ${t}s)`);
  }
}

async function renderFullVideo(page, duration) {
  const totalFrames = Math.max(1, Math.round(duration * FPS));
  console.log(
    `[render] Audio duration = ${duration.toFixed(4)}s -> Rendering ${totalFrames} frames @ ${FPS}fps (${WIDTH}x${HEIGHT})`
  );

  const ffmpegArgs = [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'png',
    '-framerate', String(FPS),
    '-i', '-',
    '-i', AUDIO_PATH,
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '16',
    '-pix_fmt', 'yuv420p',
    '-r', String(FPS),
    '-c:a', 'aac',
    '-b:a', '192k',
    '-t', duration.toFixed(4),
    '-movflags', '+faststart',
    OUTPUT_PATH,
  ];

  const ffmpeg = spawn('ffmpeg', ffmpegArgs, { stdio: ['pipe', 'inherit', 'inherit'] });

  const ffmpegDone = new Promise((resolve, reject) => {
    ffmpeg.on('error', reject);
    ffmpeg.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg exited with code ${code}`));
    });
  });

  const startMs = Date.now();
  for (let frame = 0; frame < totalFrames; frame++) {
    const t = frame / FPS;
    await page.evaluate((timeSec) => window.setTime(timeSec), t);
    const pngBuffer = await page.screenshot({ type: 'png' });

    const canContinue = ffmpeg.stdin.write(pngBuffer);
    if (!canContinue) {
      await new Promise((resolve) => ffmpeg.stdin.once('drain', resolve));
    }

    if (frame % 150 === 0 || frame === totalFrames - 1) {
      const pct = (((frame + 1) / totalFrames) * 100).toFixed(1);
      const elapsedSec = ((Date.now() - startMs) / 1000).toFixed(1);
      console.log(`[render] Frame ${frame + 1}/${totalFrames} (${pct}%) — t=${t.toFixed(2)}s [${elapsedSec}s]`);
    }
  }

  ffmpeg.stdin.end();
  await ffmpegDone;
  console.log(`[render] Successfully muxed 1:1 audio + video -> ${OUTPUT_PATH}`);
}

async function main() {
  const args = process.argv.slice(2);
  const isPreview = args.includes('--preview');
  const timesArgIdx = args.indexOf('--times');
  const previewTimes =
    timesArgIdx !== -1 && args[timesArgIdx + 1]
      ? args[timesArgIdx + 1].split(',').map(Number)
      : [4, 15, 28, 45, 65];

  const duration = measureAudioDuration(AUDIO_PATH);
  const { server, url } = await startStaticServer(__dirname);

  let browser;
  try {
    browser = await launchChromium();
    const context = await browser.newContext({
      viewport: { width: WIDTH, height: HEIGHT },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    page.on('pageerror', (err) => {
      console.error('[pageerror]', err);
    });

    await page.goto(`${url}/index.html?headless=1`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__READY__ === true, null, { timeout: 15000 });

    if (isPreview) {
      await renderPreviewFrames(page, previewTimes);
    } else {
      await renderFullVideo(page, duration);
    }
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error('[render] Fatal error:', err);
  process.exit(1);
});
