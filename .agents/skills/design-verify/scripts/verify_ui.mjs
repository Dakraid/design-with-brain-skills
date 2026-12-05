#!/usr/bin/env node
// Automated multi-viewport UI verifier (Playwright or Puppeteer).
// Captures fold + full-page screenshots and checks runtime errors, broken images, CLS,
// overflow, clipping, text occlusion, z-index clip traps, WCAG AA contrast, gray-on-color,
// typography/hierarchy/rhythm, touch targets, hidden-at-rest content, and AI-slop tells.
//
// Usage:
//   node verify_ui.mjs <url-or-file> [--out artifacts/verify] [--viewports 1440x900,390x844]
//                      [--wait 500] [--dark] [--reduced-motion] [--json] [--strict]

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

function parseArgs(argv) {
  const o = { viewports: '1440x900,390x844', out: 'artifacts/verify', wait: 500 };
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') return { help: true };
    if (a.startsWith('--')) {
      const k = a.slice(2);
      if (['json', 'strict', 'dark', 'reduced-motion', 'no-screenshots'].includes(k)) {
        o[k] = true;
      } else if (i + 1 < argv.length) {
        o[k] = argv[++i];
      }
    } else {
      pos.push(a);
    }
  }
  o.target = pos[0];
  return o;
}

const opts = parseArgs(process.argv.slice(2));
if (opts.help) {
  console.log(`Usage: verify_ui.mjs <url-or-html-file> [options]
  --out <dir>              Screenshot & report output dir (default: artifacts/verify)
  --viewports <WxH,...>    Comma-separated viewports (default: 1440x900,390x844)
  --wait <ms>              Settle delay after load (default: 500)
  --dark                   Emulate prefers-color-scheme: dark
  --reduced-motion         Emulate prefers-reduced-motion: reduce
  --no-screenshots         Skip saving PNG screenshots
  --json                   Output machine-readable JSON report
  --strict                 Exit non-zero on warnings as well as errors`);
  process.exit(0);
}

if (!opts.target) {
  console.error('Error: missing <url-or-html-file>. Run with --help for usage.');
  process.exit(2);
}

const targetUrl = /^https?:\/\/|^file:\/\//i.test(opts.target)
  ? opts.target
  : pathToFileURL(path.resolve(opts.target)).href;

const viewports = String(opts.viewports).split(',').map((s) => {
  const m = s.trim().match(/^(\d+)x(\d+)$/i);
  if (!m) throw new Error(`Invalid viewport "${s}" (expected WxH, e.g. 1440x900)`);
  const width = Number(m[1]);
  const height = Number(m[2]);
  return { width, height, label: width <= 500 ? `mobile-${width}x${height}` : `desktop-${width}x${height}`, isMobile: width <= 500 };
});

function loadDriver() {
  const tryLoad = (name) => {
    try { return require(name); } catch { /* fall through */ }
    try { return require(path.resolve(process.cwd(), 'node_modules', name)); } catch { return null; }
  };
  const pw = tryLoad('playwright') || tryLoad('playwright-core');
  if (pw?.chromium) return { kind: 'playwright', mod: pw };
  const pup = tryLoad('puppeteer') || tryLoad('puppeteer-core');
  if (pup) return { kind: 'puppeteer', mod: pup };
  return null;
}

// In-page comprehensive DOM, geometry, contrast, hierarchy, and anti-slop audit function.
function inPageAudit(isMobile) {
  const findings = [];
  const add = (rule, severity, message, selector) => {
    if (findings.length < 250) findings.push({ rule, severity, message, selector: selector || '' });
  };

  const sel = (el) => {
    if (!el || !el.tagName) return '';
    let s = el.tagName.toLowerCase();
    if (el.id) s += `#${el.id}`;
    else if (typeof el.className === 'string' && el.className.trim()) {
      s += '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.');
    }
    return s;
  };

  const isVisible = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0.5 && r.height > 0.5;
  };

  const parseColor = (str) => {
    const m = str && str.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+%?))?\s*\)/i);
    if (!m) return null;
    let a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: +m[1], g: +m[2], b: +m[3], a };
  };

  const composite = (fg, bg) => {
    const a = fg.a;
    return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 };
  };

  const relLum = ({ r, g, b }) => {
    const f = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };

  const contrast = (c1, c2) => {
    const l1 = relLum(c1), l2 = relLum(c2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };

  const effectiveBg = (el) => {
    const chain = [];
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const c = parseColor(getComputedStyle(cur).backgroundColor);
      if (c && c.a > 0) chain.push(c);
      if (c && c.a >= 0.999) break;
      cur = cur.parentElement;
    }
    let bg = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = chain.length - 1; i >= 0; i--) bg = composite(chain[i], bg);
    return bg;
  };

  const chroma = (c) => Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b);
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const rootBg = effectiveBg(document.body || document.documentElement);
  const rootDark = relLum(rootBg) < 0.1;

  // 1. Horizontal page overflow
  const docOverflow = document.documentElement.scrollWidth - vw;
  if (docOverflow > 1) {
    let widest = null, maxRight = vw;
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.right > maxRight + 1 && isVisible(el)) { maxRight = r.right; widest = el; }
    }
    add('horizontal-overflow', 'error', `Page overflows viewport horizontally by ${Math.round(docOverflow)}px (widest: ${sel(widest)})`, sel(widest));
  }

  // 2. Broken images
  for (const img of document.querySelectorAll('img')) {
    if (!img.getAttribute('src') && !img.getAttribute('srcset')) {
      add('broken-image', 'error', '<img> missing src/srcset', sel(img));
    } else if (img.complete && img.naturalWidth === 0 && isVisible(img)) {
      add('broken-image', 'error', `Image failed to load: ${img.getAttribute('src')}`, sel(img));
    }
  }

  // 3. Content hidden at rest
  let totalTextChars = 0, hiddenTextChars = 0;
  for (const el of document.querySelectorAll('main *, section *, article *, p, h1, h2, h3')) {
    const txt = (el.textContent || '').trim();
    if (!txt || el.children.length > 0) continue;
    const cs = getComputedStyle(el);
    totalTextChars += txt.length;
    if (parseFloat(cs.opacity) === 0 || cs.visibility === 'hidden') hiddenTextChars += txt.length;
  }
  if (totalTextChars > 100 && hiddenTextChars / totalTextChars > 0.25) {
    add('content-hidden-at-rest', 'error', `${Math.round((hiddenTextChars / totalTextChars) * 100)}% of page text is hidden at rest (opacity:0 or visibility:hidden)`);
  }

  // 4. Overused monoculture fonts
  const OVERUSED = new Set([
    'inter', 'roboto', 'opensans', 'lato', 'montserrat', 'arial', 'helvetica',
    'fraunces', 'instrumentsans', 'instrumentserif', 'geist', 'geistsans', 'geistmono',
    'monasans', 'plusjakartasans', 'spacegrotesk', 'recoleta',
  ]);
  const primaryFont = (getComputedStyle(document.body).fontFamily || '').split(',')[0].replace(/['"]/g, '').trim();
  if (primaryFont && OVERUSED.has(primaryFont.toLowerCase().replace(/[\s_-]+/g, ''))) {
    add('overused-font', 'warn', `Body uses monoculture font "${primaryFont}" — verify if intentional for Operate/Read mode or pinned by brief`, 'body');
  }

  // 5. Heading hierarchy & rhythm
  const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(isVisible);
  let prevLevel = 0;
  const headingSizes = [];
  for (const h of headings) {
    const lvl = Number(h.tagName[1]);
    if (prevLevel > 0 && lvl > prevLevel + 1) {
      add('skipped-heading', 'warn', `Skipped heading level h${prevLevel} -> h${lvl}`, sel(h));
    }
    prevLevel = lvl;
    const fs = parseFloat(getComputedStyle(h).fontSize);
    headingSizes.push(fs);
    const prevEl = h.previousElementSibling;
    const nextEl = h.nextElementSibling;
    if (prevEl && nextEl && isVisible(prevEl) && isVisible(nextEl)) {
      const above = h.getBoundingClientRect().top - prevEl.getBoundingClientRect().bottom;
      const below = nextEl.getBoundingClientRect().top - h.getBoundingClientRect().bottom;
      if (below > 8 && above >= 0 && above < below * 0.75) {
        add('heading-rhythm', 'warn', `Heading has less space above (${Math.round(above)}px) than below (${Math.round(below)}px)`, sel(h));
      }
    }
    // Kicker / eyebrow above heading check
    if (prevEl && isVisible(prevEl) && ['P', 'SPAN', 'DIV', 'SMALL'].includes(prevEl.tagName)) {
      const pt = (prevEl.textContent || '').trim();
      const pcs = getComputedStyle(prevEl);
      const pfs = parseFloat(pcs.fontSize);
      const ls = parseFloat(pcs.letterSpacing) || 0;
      const isCaps = pcs.textTransform === 'uppercase' || (pt.length >= 2 && pt === pt.toUpperCase() && /[A-Z]/.test(pt));
      const exempt = /^(step\s+\d|section\s+\d|§|\d{4}|\d+\.\d)/i.test(pt) || prevEl.closest('nav,form,table,figure,ol,ul');
      if (!exempt && pt.length >= 2 && pt.length <= 34 && fs >= 20 && pfs <= Math.max(14, Math.min(16, fs * 0.45)) && isCaps && ls >= pfs * 0.06) {
        add('kicker-above-heading', 'warn', `Kicker/eyebrow "${pt}" directly above ${h.tagName.toLowerCase()}`, sel(prevEl));
      }
    }
  }
  const bodyFs = parseFloat(getComputedStyle(document.body).fontSize) || 16;
  if (headingSizes.length > 0 && Math.max(...headingSizes) / bodyFs < 1.25) {
    add('flat-type-hierarchy', 'warn', `Max heading size (${Math.max(...headingSizes)}px) is <1.25x body (${bodyFs}px)`);
  }

  // 6. Element-level audit: contrast, typography, clipping, occlusion, layering, touch targets, slop
  let contrastWarns = 0, occlusionWarns = 0, clipWarns = 0, touchWarns = 0, nestedCardWarns = 0;
  const isCardLike = (el) => {
    const cs = getComputedStyle(el);
    const hasBorder = parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none' && (parseColor(cs.borderTopColor)?.a ?? 0) > 0.05;
    const hasShadow = cs.boxShadow && cs.boxShadow !== 'none';
    const hasRadius = parseFloat(cs.borderTopLeftRadius) > 0;
    const bg = parseColor(cs.backgroundColor);
    const hasBg = bg && bg.a > 0.05;
    return (hasBorder || hasShadow) && (hasRadius || hasBg) && el.getBoundingClientRect().height >= 48;
  };

  const allEls = [...document.querySelectorAll('body *')].slice(0, 1500);
  for (const el of allEls) {
    if (!isVisible(el)) continue;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const tag = el.tagName.toLowerCase();

    // Direct text node check
    const directText = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();
    const fs = parseFloat(cs.fontSize);

    if (directText.length > 0) {
      // Tiny / undersized text
      if (directText.length > 20 && !['code', 'pre', 'sub', 'sup', 'figcaption'].includes(tag) && cs.textTransform !== 'uppercase' && fs < 12) {
        add('tiny-text', 'warn', `Running prose is ${fs.toFixed(1)}px (<12px)`, sel(el));
      } else if (directText.length >= 2 && !['sub', 'sup', 'option', 'code'].includes(tag) && fs <= 10.9) {
        add('undersized-ui-text', 'warn', `UI text "${directText.slice(0, 24)}" is ${fs.toFixed(1)}px (<11px)`, sel(el));
      }

      // Tight leading & long measure on prose
      const lh = parseFloat(cs.lineHeight);
      if (['p', 'li', 'blockquote', 'dd'].includes(tag) && directText.length > 40) {
        if (!Number.isNaN(lh) && r.height >= lh * 1.5 && lh / fs < 1.3) {
          add('tight-leading', 'warn', `Wrapped prose line-height ratio ${(lh / fs).toFixed(2)} (<1.3)`, sel(el));
        }
        const approxChars = r.width / (fs * 0.5);
        if (approxChars > 84 && r.height > fs * 2.2) {
          add('line-length', 'warn', `Prose measure ~${Math.round(approxChars)}ch (>80ch)`, sel(el));
        }
        const minEdge = isMobile ? 12 : 16;
        if (r.left < minEdge - 1 || vw - r.right < minEdge - 1) {
          add('body-text-viewport-edge', 'warn', `Body text sits <${minEdge}px from viewport edge`, sel(el));
        }
      }

      // Contrast & gray-on-color
      const fgRaw = parseColor(cs.color);
      if (fgRaw && contrastWarns < 15) {
        const bg = effectiveBg(el);
        const fg = composite(fgRaw, bg);
        const cr = contrast(fg, bg);
        const isLarge = fs >= 24 || (fs >= 18.66 && Number(cs.fontWeight) >= 700);
        const minCr = isLarge ? 3.0 : 4.5;
        if (cr < minCr) {
          contrastWarns++;
          add('low-contrast', 'error', `Contrast ${cr.toFixed(2)}:1 (<${minCr}:1) on "${directText.slice(0, 28)}"`, sel(el));
        }
        if (chroma(bg) >= 35 && chroma(fg) <= 18 && relLum(fg) > 0.08 && relLum(fg) < 0.85) {
          add('gray-on-color', 'warn', `Neutral gray text over chromatic background on "${directText.slice(0, 28)}"`, sel(el));
        }
      }

      // Text occlusion check (in-viewport elements)
      if (occlusionWarns < 10 && r.top >= 0 && r.bottom <= vh && r.left >= 0 && r.right <= vw && r.width > 10 && r.height > 8) {
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const stack = document.elementsFromPoint(cx, cy);
        const top = stack[0];
        if (top && top !== el && !el.contains(top) && !top.contains(el)) {
          const topCs = getComputedStyle(top);
          const topBg = parseColor(topCs.backgroundColor);
          if ((topBg && topBg.a > 0.6) || (top.textContent || '').trim().length > 0) {
            occlusionWarns++;
            add('text-occlusion', 'error', `Text "${directText.slice(0, 24)}" occluded at center by ${sel(top)}`, sel(el));
          }
        }
      }
    }

    // Text clipping inside overflow-hidden containers
    if (clipWarns < 10 && ['hidden', 'clip'].includes(cs.overflowX) && el.scrollWidth > el.clientWidth + 2 && (el.textContent || '').trim()) {
      if (cs.textOverflow !== 'ellipsis') {
        clipWarns++;
        add('text-overflow', 'warn', `Content overflows clipped box (${el.scrollWidth}px > ${el.clientWidth}px) without ellipsis`, sel(el));
      }
    }

    // Clipped absolute overlay inside overflow:hidden ancestor
    if (cs.position === 'absolute' && el.parentElement) {
      let anc = el.parentElement;
      while (anc && anc !== document.body) {
        const acs = getComputedStyle(anc);
        if (['hidden', 'clip'].includes(acs.overflow) || ['hidden', 'clip'].includes(acs.overflowY)) {
          const ar = anc.getBoundingClientRect();
          if (r.bottom > ar.bottom + 2 || r.right > ar.right + 2 || r.top < ar.top - 2 || r.left < ar.left - 2) {
            add('clipped-overflow-container', 'warn', `Positioned child ${sel(el)} extends outside overflow-clipped ancestor ${sel(anc)}`, sel(el));
          }
          break;
        }
        anc = anc.parentElement;
      }
    }

    // Touch target check on mobile + interactive controls
    if (['button', 'a', 'input', 'select', 'textarea'].includes(tag) || el.getAttribute('role') === 'button') {
      if (isMobile && touchWarns < 15 && tag !== 'a' || (tag === 'a' && cs.display !== 'inline')) {
        if (r.width < 24 || r.height < 24) {
          touchWarns++;
          add('touch-target-wcag', 'error', `Interactive target ${Math.round(r.width)}x${Math.round(r.height)}px (<24x24px WCAG 2.5.8 floor)`, sel(el));
        } else if (isMobile && (r.width < 44 || r.height < 44)) {
          touchWarns++;
          add('touch-target-mobile', 'warn', `Mobile interactive target ${Math.round(r.width)}x${Math.round(r.height)}px (<44x44px recommended)`, sel(el));
        }
      }
      if (isMobile && ['input', 'select', 'textarea'].includes(tag) && fs < 16) {
        add('ios-input-zoom', 'warn', `Mobile input font-size ${fs.toFixed(1)}px (<16px triggers iOS Safari auto-zoom)`, sel(el));
      }
    }

    // Mechanical craft-floor slop tells
    if ((cs.webkitBackgroundClip === 'text' || cs.backgroundClip === 'text') && /gradient\(/i.test(cs.backgroundImage)) {
      add('gradient-text', 'warn', 'Gradient text detected (craft floor refusal)', sel(el));
    }
    const rad = parseFloat(cs.borderTopLeftRadius) || 0;
    if (rad > 0) {
      const bl = parseFloat(cs.borderLeftWidth), bt = parseFloat(cs.borderTopWidth), br = parseFloat(cs.borderRightWidth), bb = parseFloat(cs.borderBottomWidth);
      if ((bl >= 3 && bl > bt * 2 && bl > br * 2) || (br >= 3 && br > bt * 2 && br > bl * 2)) {
        add('side-tab', 'warn', 'Side-tab accent bar on rounded container', sel(el));
      }
    }
    if (cs.boxShadow && cs.boxShadow !== 'none') {
      const sm = cs.boxShadow.match(/(-?\d+(?:\.\d+)?)px\s+(-?\d+(?:\.\d+)?)px\s+(\d+(?:\.\d+)?)px/);
      if (sm) {
        const [, ox, oy, blur] = sm.map(Number);
        if (blur === 0 && Math.max(Math.abs(ox), Math.abs(oy)) >= 4) {
          add('hard-offset-shadow', 'warn', `Hard zero-blur offset shadow (${ox}px ${oy}px 0) — verify neobrutalist brief`, sel(el));
        }
        if (blur > 4 && ox === 0 && oy === 0) {
          const sc = parseColor(cs.boxShadow);
          if (sc && chroma(sc) >= 30 && (sc.a > 0.1 || rootDark)) {
            add('dark-glow', 'warn', 'Zero-offset chromatic glow shadow detected', sel(el));
          }
        }
      }
    }
    if (nestedCardWarns < 5 && isCardLike(el)) {
      let p = el.parentElement;
      while (p && p !== document.body) {
        if (isCardLike(p)) {
          nestedCardWarns++;
          add('nested-cards', 'warn', `Card-like element ${sel(el)} nested inside ${sel(p)}`, sel(el));
          break;
        }
        p = p.parentElement;
      }
    }
  }

  // 7. Oversized shape-assembled inline SVG illustration
  for (const svg of document.querySelectorAll('svg')) {
    const r = svg.getBoundingClientRect();
    if (r.width >= 200 && r.height >= 200 && svg.querySelectorAll('text,tspan').length <= 2 && !svg.querySelector('pattern')) {
      const prims = svg.querySelectorAll('rect,circle,ellipse,polygon');
      const fills = new Set([...prims].map((p) => getComputedStyle(p).fill).filter((f) => f && f !== 'none' && f !== 'rgba(0, 0, 0, 0)'));
      if (prims.length >= 8 && fills.size >= 3) {
        add('shape-assembled-illustration', 'warn', `Large inline SVG (${Math.round(r.width)}x${Math.round(r.height)}) assembled from ${prims.length} colored primitives`, sel(svg));
      }
    }
  }

  // 8. Copy slop checks (buzzwords, aphoristic cadence, em-dash overuse)
  const bodyText = (document.body.innerText || '').replace(/\s+/g, ' ').trim();
  const BUZZ = [
    'streamline your', 'empower your', 'supercharge your', 'unleash your', 'unleash the power',
    'leverage the power', 'built for the modern', 'trusted by leading', 'best-in-class',
    'industry-leading', 'world-class', 'enterprise-grade', 'next-generation', 'cutting-edge',
    'transform your business', 'revolutionize', 'game-changer', 'mission-critical',
    'future-proof', 'seamless experience', 'seamlessly integrate', 'drive engagement',
    'drive growth', 'drive results', 'harness the power',
  ];
  const lowerText = bodyText.toLowerCase();
  const hitBuzz = BUZZ.filter((b) => lowerText.includes(b));
  if (hitBuzz.length > 0) {
    add('marketing-buzzword', 'warn', `Slop marketing phrase(s): ${hitBuzz.slice(0, 5).join(', ')}`, 'body');
  }
  const emDashes = (bodyText.match(/—/g) || []).length;
  if (emDashes >= 8 && bodyText.length <= emDashes * 500) {
    add('em-dash-overuse', 'warn', `High em-dash density (${emDashes} em-dashes in ${bodyText.length} chars)`, 'body');
  }
  const aphorisms = (bodyText.match(/\bNot an? [a-z][^.!?]{1,40}[.!]\s+[A-Z][^.!?]{1,60}[.!]/g) || []).length;
  if (aphorisms >= 3) {
    add('aphoristic-cadence', 'warn', `Repetitive "Not a X. Y." AI cadence (${aphorisms} occurrences)`, 'body');
  }

  return {
    viewport: { width: vw, height: vh },
    scroll: { width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight },
    cls: Number((window.__DWB_CLS__ || 0).toFixed(4)),
    findings,
  };
}

const driver = loadDriver();
if (!driver) {
  console.error('Error: neither `playwright` nor `puppeteer` is installed. Run `design-setup` or install with `npm install --no-save playwright && npx playwright install chromium`.');
  process.exit(1);
}

if (!opts['no-screenshots']) fs.mkdirSync(path.resolve(opts.out), { recursive: true });

const launchOpts = { headless: true };
if (process.env.CHROMIUM_PATH) launchOpts.executablePath = process.env.CHROMIUM_PATH;

const browser = driver.kind === 'playwright'
  ? await driver.mod.chromium.launch(launchOpts)
  : await driver.mod.launch(launchOpts);

const report = { target: targetUrl, driver: driver.kind, runs: [] };

try {
  for (const vp of viewports) {
    const pageErrors = [];
    const consoleErrors = [];
    let page;
    let context;

    if (driver.kind === 'playwright') {
      context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        hasTouch: vp.isMobile,
        isMobile: vp.isMobile,
        colorScheme: opts.dark ? 'dark' : 'light',
        reducedMotion: opts['reduced-motion'] ? 'reduce' : 'no-preference',
      });
      page = await context.newPage();
      await page.addInitScript(() => {
        window.__DWB_CLS__ = 0;
        try {
          new PerformanceObserver((list) => {
            for (const e of list.getEntries()) if (!e.hadRecentInput) window.__DWB_CLS__ += e.value;
          }).observe({ type: 'layout-shift', buffered: true });
        } catch { /* unsupported */ }
      });
    } else {
      page = await browser.newPage();
      await page.setViewport({ width: vp.width, height: vp.height, hasTouch: vp.isMobile, isMobile: vp.isMobile });
      await page.emulateMediaFeatures([
        { name: 'prefers-color-scheme', value: opts.dark ? 'dark' : 'light' },
        { name: 'prefers-reduced-motion', value: opts['reduced-motion'] ? 'reduce' : 'no-preference' },
      ]);
      await page.evaluateOnNewDocument(() => {
        window.__DWB_CLS__ = 0;
        try {
          new PerformanceObserver((list) => {
            for (const e of list.getEntries()) if (!e.hadRecentInput) window.__DWB_CLS__ += e.value;
          }).observe({ type: 'layout-shift', buffered: true });
        } catch { /* unsupported */ }
      });
    }

    page.on('pageerror', (e) => pageErrors.push(String(e.message || e)));
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

    await page.goto(targetUrl, { waitUntil: 'networkidle', timeout: 25000 }).catch(() =>
      page.goto(targetUrl, { waitUntil: 'load', timeout: 25000 }));
    await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
    await new Promise((r) => setTimeout(r, Number(opts.wait) || 500));

    const res = await page.evaluate(inPageAudit, vp.isMobile);
    for (const err of pageErrors) res.findings.unshift({ rule: 'script-error', severity: 'error', message: err, selector: 'window' });
    for (const err of consoleErrors) res.findings.push({ rule: 'console-error', severity: 'warn', message: err, selector: 'console' });
    if (res.cls > 0.1) {
      res.findings.push({ rule: 'high-cls', severity: 'error', message: `Cumulative Layout Shift is ${res.cls} (>0.1 threshold)`, selector: 'document' });
    }

    const screenshots = {};
    if (!opts['no-screenshots']) {
      const themeTag = opts.dark ? '-dark' : '';
      const foldPath = path.resolve(opts.out, `${vp.label}${themeTag}-fold.png`);
      const fullPath = path.resolve(opts.out, `${vp.label}${themeTag}-full.png`);
      await page.screenshot({ path: foldPath, fullPage: false });
      await page.screenshot({ path: fullPath, fullPage: true });
      screenshots.fold = foldPath;
      screenshots.full = fullPath;
    }

    report.runs.push({ label: vp.label, ...res, screenshots });
    if (context) await context.close();
    else await page.close();
  }
} finally {
  await browser.close();
}

const errors = report.runs.reduce((n, r) => n + r.findings.filter((f) => f.severity === 'error').length, 0);
const warns = report.runs.reduce((n, r) => n + r.findings.filter((f) => f.severity === 'warn').length, 0);
report.summary = { errors, warnings: warns };

if (opts.json) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`Target: ${report.target} (${report.driver})`);
  for (const run of report.runs) {
    console.log(`\n== ${run.label} (${run.viewport.width}x${run.viewport.height}, CLS=${run.cls})`);
    if (run.screenshots.fold) console.log(`  screenshots: ${run.screenshots.fold} | ${run.screenshots.full}`);
    if (run.findings.length === 0) {
      console.log('  OK: 0 findings');
    } else {
      for (const f of run.findings) {
        console.log(`  [${f.severity.toUpperCase()}] ${f.rule}${f.selector ? ` (${f.selector})` : ''}: ${f.message}`);
      }
    }
  }
  console.log(`\nSummary: ${errors} error(s), ${warns} warning(s)`);
}

if (errors > 0 || (opts.strict && warns > 0)) process.exit(1);
