#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { spawnSync } = require('child_process');

const OUT = __dirname;
function loadPlaywright() {
  try { return require('playwright'); } catch (_) {}
  try { return require('playwright-core'); } catch (_) {}
  const roots = ['/var/tmp/sand-playwright-runtime', '/usr/local/lib/pnpm/5/.pnpm'];
  for (const root of roots) {
    if (!fs.existsSync(root)) continue;
    for (const d of fs.readdirSync(root)) {
      for (const p of [path.join(root, d, 'node_modules/playwright-core'), path.join(root, d, 'node_modules/playwright'), path.join(root, d, 'node_modules/playwright-core')]) {
        if (fs.existsSync(p)) return require(p);
      }
    }
  }
  throw new Error('Playwright not found');
}
const { chromium } = loadPlaywright();
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  const executablePath = process.env.CHROME_PATH || '/usr/bin/google-chrome';
  const browser = await chromium.launch({
    headless: true,
    executablePath,
    args: ['--disable-frame-rate-limit', '--disable-gpu-vsync']
  });
  const errors = [], warnings = [];
  let context;
  try {
    const videoDir = path.join(OUT, '.capture');
    fs.mkdirSync(videoDir, { recursive: true });
    context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 1,
      recordVideo: { dir: videoDir, size: { width: 1280, height: 720 } }
    });
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => {
      if (m.type() === 'error') errors.push(m.text());
      if (m.type() === 'warning') warnings.push(m.text());
    });
    const created = Date.now();
    await page.goto(pathToFileURL(path.join(OUT, 'index.html')).href);
    await page.waitForFunction(() => window.murmuration && window.murmuration.state.time > 0);
    const startOffset = (Date.now() - created) / 1000;
    const t0 = Date.now();
    await page.evaluate(() => window.murmuration.drainFrames());

    const shots = [];
    const videoUrl = page.video();
        const timeline = [];
    let nextLog = 1;
    let shotIndex = 0;
    const samples = [];

    // Capture a continuous recording; select the best frames in the preview mode.
    const preview = process.argv.includes('--preview');
    const schedule = preview
      ? [3, 5, 6.5, 7.5, 8.5, 10, 12, 14, 16, 17.5, 18.5, 20]
      : [3, 8.5, 18];

    while (Date.now() - t0 < 22000) {
      const elapsed = (Date.now() - t0) / 1000;
      const simTime = await page.evaluate(() => window.murmuration.state.time);
      if (shotIndex < schedule.length && simTime >= schedule[shotIndex]) {
        const name = preview ? `.capture/preview-${shotIndex + 1}.png` : `shot${shotIndex + 1}.png`;
        await page.screenshot({ path: path.join(OUT, name), timeout: 10000 });
        const state = await page.evaluate(() => window.murmuration.state);
        shots.push({ file: name, elapsed: Number(elapsed.toFixed(2)), ...state });
        shotIndex++;
      }
      if (elapsed >= nextLog) {
        const data = await page.evaluate(() => ({
          state: window.murmuration.state,
          window: window.murmuration.lastWindow,
          frames: window.murmuration.drainFrames()
        }));
        for (const f of data.frames) samples.push(f);
        timeline.push({
          elapsed: Number(elapsed.toFixed(2)),
          simTime: Number(data.state.time.toFixed(2)),
          frightened: data.state.frightened,
          hawkAttack: data.state.hawk.attack,
          ...data.window
        });
        nextLog++;
      }
      await sleep(80);
    }

    // Verify interactions after the main recording.
    await page.mouse.click(640, 320);
    await sleep(100);
    const attractorState = await page.evaluate(() => window.murmuration.state.placed);
    await page.mouse.click(400, 300, { button: 'right' });
    await sleep(100);
    const predatorState = await page.evaluate(() => window.murmuration.state.placed);

    await context.close();
    context = null;
    const webm = await videoUrl.path();
    const mp4 = path.join(OUT, preview ? '.capture/preview.mp4' : 'murmuration.mp4');
    const ff = spawnSync('ffmpeg', [
      '-y', '-ss', String(Math.max(0, startOffset - .1)), '-i', webm,
      '-t', '21.5', '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21',
      '-pix_fmt', 'yuv420p', '-r', '30', '-movflags', '+faststart', mp4
    ], { encoding: 'utf8' });
    if (ff.status !== 0) throw new Error(ff.stderr);

    const probe = spawnSync('ffprobe', [
      '-v', 'error', '-show_entries',
      'stream=codec_name,width,height,pix_fmt,r_frame_rate,nb_frames:format=duration,size',
      '-of', 'json', mp4
    ], { encoding: 'utf8' });
    const sorted = samples.slice().sort((a, b) => a - b);
    const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
    const result = {
      birds: 2200,
      shots,
      fps: {
        frames: samples.length,
        averageFrameMs: avg,
        averageFps: 1000 / avg,
        medianFrameMs: sorted[Math.floor(sorted.length * .5)],
        p95FrameMs: sorted[Math.floor(sorted.length * .95)],
        percentWithin90Fps: 100 * samples.filter(v => v <= 11.11).length / samples.length,
        percentWithin120Fps: 100 * samples.filter(v => v <= 8.33).length / samples.length
      },
      errors, warnings, attractorState, predatorState,
      video: JSON.parse(probe.stdout),
      timeline
    };
    fs.writeFileSync(path.join(OUT, preview ? '.capture/preview.json' : 'capture-metrics.json'), JSON.stringify(result, null, 2));
    fs.rmSync(webm, { force: true });
    console.log(JSON.stringify({ fps: result.fps, errors, warnings, video: result.video, shots: shots.map(s => ({file:s.file, time:s.time, frightened:s.frightened})) }, null, 2));
  } finally {
    if (context) await context.close();
    await browser.close();
  }
}
main().catch(e => { console.error(e); process.exit(1); });
