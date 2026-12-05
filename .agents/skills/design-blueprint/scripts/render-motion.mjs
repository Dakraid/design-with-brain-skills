#!/usr/bin/env node
// Render a dimensional-drawing motion scene to MP4 or PNG still using Playwright + ffmpeg.
// Usage:
//   node render-motion.mjs --scene <scene.js> --css <base.css> --out <out.mp4>
//     [--duration 11] [--fps 60] [--width 1920] [--height 1080] [--bg #ffffff] [--id drawing]
//     [--still 5.9 --out frame.png] [--ffmpeg /path/to/ffmpeg]

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '-h' || argv[i] === '--help') return { help: true };
    if (!argv[i].startsWith('--')) continue;
    const k = argv[i].slice(2);
    const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
    o[k] = v;
  }
  return o;
}

const o = parseArgs(process.argv.slice(2));
if (o.help) {
  console.log(`Usage: render-motion.mjs --scene <file.js> [--css <base.css>] --out <out.mp4|frame.png>
  --duration <sec>  Duration in seconds (default 11)
  --fps <n>         Frames per second (default 60)
  --width <px>      Stage width (default 1920)
  --height <px>     Stage height (default 1080)
  --bg <hex>        Background color (default #ffffff)
  --still <sec>     Render one PNG still at timestamp t instead of MP4
  --ffmpeg <path>   Path to ffmpeg binary (default: ffmpeg on PATH)`);
  process.exit(0);
}
if (!o.scene) {
  console.error('missing --scene <file.js> (run with --help for usage)');
  process.exit(2);
}

const W = +(o.width || 1920);
const H = +(o.height || 1080);
const FPS = +(o.fps || 60);
const DUR = +(o.duration || 11);
const BG = o.bg || '#ffffff';
const OUT = resolve(o.out || (o.still !== undefined ? 'frame.png' : 'out.mp4'));
const sceneJs = readFileSync(resolve(o.scene), 'utf8');
const sceneCss = o.css ? readFileSync(resolve(o.css), 'utf8') : '';

let html = readFileSync(resolve(here, 'player.html'), 'utf8');
html = html
  .replace('/*__CSS__*/', () => sceneCss)
  .replace('/*__JS__*/', () => sceneJs.replace(/<\/script/gi, '<\\/script'))
  .replace('<script>\n  const cfg', () =>
    `<script>window.__CFG__=${JSON.stringify({ w: W, h: H, bg: BG, scene: o.id || null })};</script>\n<script>\n  const cfg`);

let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  try {
    ({ chromium } = require(resolve(process.cwd(), 'node_modules/playwright')));
  } catch {
    console.error('playwright not found: install with `npm install --no-save playwright && npx playwright install chromium`');
    process.exit(1);
  }
}

const launch = {};
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
page.on('pageerror', (e) => console.error('[scene error]', e.message));

await page.setContent(html, { waitUntil: 'load', timeout: 15000 }).catch(() => {});
await page.waitForFunction(() => window.__READY__ === true, null, { timeout: 15000 });
await page.evaluate(() => document.fonts && document.fonts.ready);

const shot = () => page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: W, height: H } });

if (o.still !== undefined) {
  await page.evaluate((t) => window.R(t), +o.still);
  const buf = await shot();
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, buf);
  console.log('still →', OUT);
  await browser.close();
  process.exit(0);
}

mkdirSync(dirname(OUT), { recursive: true });
const ffmpeg = spawn(o.ffmpeg || 'ffmpeg', [
  '-y', '-loglevel', 'error',
  '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', String(o.crf || 16), '-preset', 'medium',
  '-movflags', '+faststart', OUT,
], { stdio: ['pipe', 'inherit', 'inherit'] });
ffmpeg.on('error', () => { console.error('ffmpeg not found on PATH (or pass --ffmpeg /path/to/ffmpeg)'); process.exit(1); });

const N = Math.round(DUR * FPS);
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  await page.evaluate((t) => window.R(t), i / FPS);
  const buf = await shot();
  if (!ffmpeg.stdin.write(buf)) await new Promise((r) => ffmpeg.stdin.once('drain', r));
  if (i % FPS === 0) process.stdout.write(`\rframe ${i}/${N}`);
}
ffmpeg.stdin.end();
await new Promise((r) => ffmpeg.on('close', r));
await browser.close();
console.log(`\r${N} frames → ${OUT}  (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
