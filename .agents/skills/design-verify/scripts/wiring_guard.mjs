#!/usr/bin/env node
// Zero-dependency HTML/JSX/template functional wiring regression guard.
// Snapshots links (href), forms (action/method), fields (name/type/required), buttons,
// IDs, data-testid hooks, and inline event handlers so redesigns never drop working wiring.
//
// Usage:
//   node wiring_guard.mjs --snapshot <out.json> <file1> [file2...]
//   node wiring_guard.mjs --diff <before.json> <file1> [file2...]

import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const o = { files: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') return { help: true };
    if (a === '--snapshot' && i + 1 < argv.length) o.snapshot = argv[++i];
    else if (a === '--diff' && i + 1 < argv.length) o.diff = argv[++i];
    else o.files.push(a);
  }
  return o;
}

function fnv1a(str) {
  let h = 2166136261n;
  for (let i = 0; i < str.length; i++) {
    h ^= BigInt(str.charCodeAt(i));
    h = BigInt.asUintN(64, h * 1099511628211n);
  }
  return h.toString(16);
}

function extractAttrs(tagText) {
  const attrs = {};
  const re = /([a-zA-Z0-9_:@-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([^}]*)\}|([^\s>]+)))?/g;
  let m;
  while ((m = re.exec(tagText))) {
    const k = m[1].toLowerCase();
    attrs[k] = m[2] ?? m[3] ?? m[4] ?? m[5] ?? true;
  }
  return attrs;
}

function scanSource(src) {
  const out = { links: [], forms: [], fields: [], testIds: [], ids: [], handlers: [] };
  const clean = src.replace(/<!--[\s\S]*?-->/g, '');
  const tagRe = /<([a-zA-Z][a-zA-Z0-9:-]*)\b([^>]*)>/g;
  let m;
  while ((m = tagRe.exec(clean))) {
    const tag = m[1].toLowerCase();
    const attrs = extractAttrs(m[2]);
    if (tag === 'a' && typeof attrs.href === 'string') out.links.push(attrs.href.trim());
    if (tag === 'form') out.forms.push(`${String(attrs.method || 'get').toLowerCase()}:${attrs.action || ''}`);
    if (['input', 'select', 'textarea'].includes(tag) && typeof attrs.name === 'string') {
      out.fields.push(`${attrs.name}:${attrs.type || tag}${attrs.required !== undefined ? ':req' : ''}`);
    }
    if (typeof attrs['data-testid'] === 'string') out.testIds.push(attrs['data-testid']);
    if (typeof attrs.id === 'string') out.ids.push(attrs.id);
    for (const [k, v] of Object.entries(attrs)) {
      if (/^on[a-z]+$/i.test(k) && typeof v === 'string') {
        out.handlers.push(`${tag}.${k}:${fnv1a(v.replace(/\s+/g, ' ').trim())}`);
      }
    }
  }
  for (const k of Object.keys(out)) out[k].sort();
  return out;
}

function scanFiles(files) {
  const merged = { links: [], forms: [], fields: [], testIds: [], ids: [], handlers: [] };
  for (const f of files) {
    const res = scanSource(fs.readFileSync(path.resolve(f), 'utf8'));
    for (const k of Object.keys(merged)) merged[k].push(...res[k]);
  }
  for (const k of Object.keys(merged)) merged[k].sort();
  return merged;
}

function multisetMissing(before, after) {
  const counts = new Map();
  for (const item of after) counts.set(item, (counts.get(item) || 0) + 1);
  const missing = [];
  for (const item of before) {
    const n = counts.get(item) || 0;
    if (n > 0) counts.set(item, n - 1);
    else missing.push(item);
  }
  return missing;
}

const o = parseArgs(process.argv.slice(2));
if (o.help) {
  console.log(`Usage:
  wiring_guard.mjs --snapshot <out.json> <file...>
  wiring_guard.mjs --diff <before.json> <file...>`);
  process.exit(0);
}
if ((!o.snapshot && !o.diff) || o.files.length === 0) {
  console.error('Error: pass --snapshot <out.json> or --diff <before.json> followed by file(s).');
  process.exit(2);
}

const current = scanFiles(o.files);

if (o.snapshot) {
  const dest = path.resolve(o.snapshot);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, JSON.stringify(current, null, 2));
  console.log(`Wiring snapshot saved → ${dest} (${Object.values(current).reduce((a, b) => a + b.length, 0)} hooks)`);
  process.exit(0);
}

const before = JSON.parse(fs.readFileSync(path.resolve(o.diff), 'utf8'));
let dropped = 0;
for (const key of Object.keys(before)) {
  const miss = multisetMissing(before[key] || [], current[key] || []);
  if (miss.length > 0) {
    dropped += miss.length;
    console.error(`DROPPED ${key} (${miss.length}): ${miss.join(', ')}`);
  }
}

if (dropped > 0) {
  console.error(`\nFAIL: ${dropped} functional wiring hook(s) dropped during edit/redesign.`);
  process.exit(1);
}
console.log('OK: all functional wiring hooks preserved.');
