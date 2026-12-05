// Spec validation/normalization. Accepts interview ({questions|steps}) and deck ({slides})
// shapes; both normalize into one list of questions with uniform content blocks.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const QUESTION_TYPES = ['info', 'single', 'multi', 'text', 'slide'];
const BLOCK_TYPES = ['markdown', 'code', 'mermaid', 'html', 'image', 'table', 'chart'];

const isStr = (v) => typeof v === 'string' && v.trim() !== '';
const optStr = (v, where) => {
  if (v !== undefined && typeof v !== 'string') throw new Error(`${where} must be a string`);
  return v;
};
export const expandHome = (p) => p.replace(/^~(?=\/|$)/, os.homedir());

// spec: object, JSON string, or path to a .json file. Returns { spec, baseDir } where baseDir
// resolves relative image paths.
export function loadSpec(input, cwd = process.cwd()) {
  if (typeof input === 'string') {
    const t = input.trim();
    if (t.startsWith('{')) return { spec: normalizeSpec(JSON.parse(t)), baseDir: cwd };
    const file = path.resolve(cwd, expandHome(t));
    return { spec: normalizeSpec(JSON.parse(fs.readFileSync(file, 'utf8'))), baseDir: path.dirname(file) };
  }
  return { spec: normalizeSpec(input), baseDir: cwd };
}

export function normalizeSpec(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('spec must be an object');
  let list = raw.questions ?? raw.steps;
  if (!list && Array.isArray(raw.slides)) list = raw.slides.map((s) => ({ ...s, type: s.type ?? 'slide' }));
  if (!Array.isArray(list) || list.length === 0) throw new Error('spec needs a non-empty "questions" (or "slides") array');
  const questions = list.map((q, i) => normalizeQuestion(q, i));
  assertUniqueIds(questions);
  return { title: optStr(raw.title, 'title') ?? 'Design Studio', description: optStr(raw.description, 'description'), questions };
}

export function assertUniqueIds(questions) {
  const seen = new Set();
  for (const q of questions) {
    if (seen.has(q.id)) throw new Error(`duplicate question id "${q.id}"`);
    seen.add(q.id);
  }
}

export function normalizeQuestion(q, index = 0) {
  if (!q || typeof q !== 'object') throw new Error(`question at index ${index} must be an object`);
  if (!isStr(q.id)) throw new Error(`question at index ${index} must have a non-empty id`);
  const where = `Question "${q.id}"`;
  const type = q.type ?? (q.options ? 'single' : 'info');
  if (!QUESTION_TYPES.includes(type)) throw new Error(`${where}: type must be one of: ${QUESTION_TYPES.join(', ')}`);
  const question = q.question ?? q.title;
  if (!isStr(question)) throw new Error(`${where}: needs non-empty "question" (or "title") text`);
  if (q.weight !== undefined && !['critical', 'minor'].includes(q.weight)) throw new Error(`${where}: weight must be "critical" or "minor"`);
  if (q.columns !== undefined && ![1, 2, 3, 4].includes(q.columns)) throw new Error(`${where}: columns must be 1, 2, 3 or 4`);
  if (q.conviction !== undefined && !['strong', 'slight'].includes(q.conviction)) throw new Error(`${where}: conviction must be "strong" or "slight"`);

  const blocks = [];
  if (q.content !== undefined) blocks.push(contentBlock(q.content, `${where} content`));
  const media = q.media === undefined ? [] : Array.isArray(q.media) ? q.media : [q.media];
  media.forEach((m, i) => blocks.push(block(m, `${where} media[${i}]`)));

  const out = {
    id: q.id,
    type: type === 'slide' ? 'single' : type,
    question,
    context: optStr(q.context, `${where}: context`),
    weight: q.weight,
    columns: q.columns,
    preselect: q.conviction !== 'slight',
    blocks,
    options: [],
    layout: 'list',
    thread: [],
    pending: null,
  };

  if (out.type === 'single' || out.type === 'multi') {
    if (!Array.isArray(q.options) || q.options.length === 0) throw new Error(`${where}: ${type} questions need a non-empty options array`);
    out.options = normalizeOptions(q.options, where, type === 'slide');
    out.layout = type === 'slide' || out.options.some((o) => o.visual) ? 'cards' : 'list';
    const rec = q.recommended === undefined ? [] : Array.isArray(q.recommended) ? q.recommended : [q.recommended];
    if (out.type === 'single' && rec.length > 1) throw new Error(`${where}: single questions take one recommended label`);
    for (const label of rec) {
      const o = out.options.find((x) => x.label === label);
      if (!o) throw new Error(`${where}: recommended "${label}" is not one of the option labels`);
      o.recommended = true;
    }
    if (out.type === 'single' && out.options.filter((o) => o.recommended).length > 1) throw new Error(`${where}: only one option can be recommended`);
  } else if (q.options !== undefined) {
    throw new Error(`${where}: options are only allowed on single, multi and slide questions`);
  }
  return out;
}

// requirePreview: slide/card questions need a visual preview on every option.
export function normalizeOptions(options, where, requirePreview, existing = []) {
  if (!Array.isArray(options) || options.length === 0) throw new Error(`${where}: options must be a non-empty array`);
  const labels = new Set(existing.map((o) => o.label));
  return options.map((o, i) => {
    const opt = normalizeOption(o, where, i);
    if (labels.has(opt.label)) throw new Error(`${where}: duplicate option label "${opt.label}"`);
    labels.add(opt.label);
    if (requirePreview && !opt.visual) throw new Error(`${where}: option "${opt.label}" must have non-empty previewHtml or previewBlocks`);
    return opt;
  });
}

function normalizeOption(o, where, index) {
  if (typeof o === 'string') {
    if (!isStr(o)) throw new Error(`${where}: option at index ${index} must be non-empty`);
    return { label: o, preview: [], visual: false };
  }
  if (!o || typeof o !== 'object') throw new Error(`${where}: option at index ${index} must be a string or object`);
  if (!isStr(o.label)) throw new Error(`${where}: option at index ${index} must have a non-empty label`);
  const ow = `${where}: option "${o.label}"`;
  const hasHtml = isStr(o.previewHtml);
  const hasBlocks = Array.isArray(o.previewBlocks) && o.previewBlocks.length > 0;
  if (o.previewHtml !== undefined && typeof o.previewHtml !== 'string') throw new Error(`${ow} previewHtml must be a string`);
  if (hasHtml && hasBlocks) throw new Error(`${ow} must have either previewHtml or previewBlocks, not both`);
  const preview = hasHtml
    ? [{ type: 'html', content: o.previewHtml }]
    : hasBlocks ? o.previewBlocks.map((b, i) => block(b, `${ow} previewBlocks[${i}]`)) : [];
  const visual = preview.length > 0;
  if (o.content !== undefined) preview.push(contentBlock(o.content, `${ow} content`));
  return {
    label: o.label,
    description: optStr(o.description, `${ow} description`),
    aside: optStr(o.aside, `${ow} aside`),
    recommended: o.recommended === true,
    preview,
    visual,
  };
}

function contentBlock(c, where) {
  if (!c || typeof c !== 'object' || !isStr(c.source)) throw new Error(`${where} needs a non-empty "source"`);
  const md = c.lang === 'md' || c.lang === 'markdown';
  if (md && !c.showSource) return { type: 'markdown', content: c.source, title: c.title, file: c.file };
  return { type: 'code', code: c.source, lang: c.lang || 'text', title: c.title, file: c.file };
}

function block(b, where) {
  if (!b || typeof b !== 'object') throw new Error(`${where} must be an object`);
  if (!BLOCK_TYPES.includes(b.type)) throw new Error(`${where} type must be one of: ${BLOCK_TYPES.join(', ')}`);
  const caption = optStr(b.caption, `${where} caption`);
  const need = (v, field) => {
    if (!isStr(v)) throw new Error(`${where}: ${b.type} block must have non-empty ${field}`);
    return v;
  };
  switch (b.type) {
    case 'markdown': return { type: 'markdown', content: need(b.content ?? b.source, 'content'), caption };
    case 'html': return { type: 'html', content: need(b.content ?? b.html, 'content'), caption };
    case 'mermaid': return { type: 'mermaid', content: need(b.content ?? b.mermaid, 'content'), caption };
    case 'code': return { type: 'code', code: need(b.code ?? b.source, 'code'), lang: b.lang || 'text', file: b.file, title: b.title, caption };
    case 'image': return { type: 'image', src: need(b.src, 'src'), alt: b.alt ?? '', caption };
    case 'table': {
      const t = b.table;
      if (!t || !Array.isArray(t.headers) || !Array.isArray(t.rows) || !t.rows.every(Array.isArray)) {
        throw new Error(`${where}: table block needs table.headers (array) and table.rows (array of arrays)`);
      }
      return { type: 'table', table: { headers: t.headers.map(String), rows: t.rows.map((r) => r.map(String)), highlights: t.highlights ?? [] }, caption };
    }
    case 'chart': {
      if (!b.chart || !isStr(b.chart.type) || typeof b.chart.data !== 'object') throw new Error(`${where}: chart block needs chart.type and chart.data (Chart.js config)`);
      return { type: 'chart', chart: b.chart, caption };
    }
  }
}

export function* allBlocks(q) {
  yield* q.blocks;
  for (const o of q.options) yield* o.preview;
}
