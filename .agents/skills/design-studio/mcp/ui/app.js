'use strict';
// Design Studio client. Server owns questions (options, threads, pending state) and pushes them
// over SSE; the user's draft answers live here and in localStorage.

const sid = location.pathname.split('/')[2];
const token = new URLSearchParams(location.search).get('t') || '';
const api = (p) => `/s/${sid}/${p}?t=${encodeURIComponent(token)}`;
const STORE = `design-studio:${sid}`;
const dark = matchMedia('(prefers-color-scheme: dark)').matches;
const $ = (sel) => document.querySelector(sel);

const questions = new Map();
const ui = {};
let draft = loadDraft();
let agentName = 'Assistant';

function loadDraft() {
  try {
    const d = JSON.parse(localStorage.getItem(STORE));
    if (d && d.answers) return { answers: d.answers, notes: d.notes || {}, feedback: d.feedback || {} };
  } catch { /* storage blocked or empty */ }
  return { answers: {}, notes: {}, feedback: {} };
}
function saveDraft() {
  try { localStorage.setItem(STORE, JSON.stringify(draft)); } catch { /* best effort */ }
  updateProgress();
}

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'value') el.value = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid);
  return el;
}

// ---------- rich content ----------

function md(text) {
  const el = h('div', { class: 'md' });
  if (window.marked && window.DOMPurify) {
    el.innerHTML = DOMPurify.sanitize(marked.parse(text));
    el.querySelectorAll('pre > code.language-mermaid').forEach((c) => c.parentElement.replaceWith(mermaidEl(c.textContent)));
    el.querySelectorAll('pre code').forEach(highlight);
    el.querySelectorAll('a').forEach((a) => { a.target = '_blank'; a.rel = 'noopener'; });
  } else {
    el.textContent = text;
    el.classList.add('plain');
  }
  return el;
}

function highlight(code) {
  const lang = [...code.classList].find((c) => c.startsWith('language-'))?.slice(9);
  if (window.hljs && lang && hljs.getLanguage(lang)) hljs.highlightElement(code);
}

let mermaidSeq = 0;
function mermaidEl(src) {
  const el = h('div', { class: 'mermaid-host' }, h('pre', { class: 'plain' }, src));
  if (window.mermaid) {
    if (!mermaidSeq) mermaid.initialize({ startOnLoad: false, theme: dark ? 'dark' : 'default', securityLevel: 'strict' });
    mermaid.render(`mmd${++mermaidSeq}`, src)
      .then(({ svg }) => { el.innerHTML = svg; })
      .catch((err) => el.append(h('div', { class: 'error' }, `Mermaid error: ${err.message || err}`)));
  }
  return el;
}

const FRAME_HEAD = '<!doctype html><meta charset="utf-8"><style>html,body{margin:0}body{font:14px/1.45 system-ui,sans-serif;background:#fff;color:#111}</style>'
  + '<script>(()=>{const s=()=>parent.postMessage({designStudioFrame:1,h:Math.max(document.documentElement.scrollHeight,document.body?document.body.scrollHeight:0)},"*");'
  + 'addEventListener("load",s);new ResizeObserver(s).observe(document.documentElement)})()<\/script>';
function frameEl(html) {
  return h('iframe', { class: 'frame', title: 'preview', sandbox: 'allow-scripts allow-forms allow-modals allow-popups', srcdoc: FRAME_HEAD + html });
}
addEventListener('message', (e) => {
  if (!e.data || !e.data.designStudioFrame) return;
  for (const f of document.querySelectorAll('iframe.frame')) {
    if (f.contentWindow === e.source) f.style.height = `${Math.min(Math.max(e.data.h, 40), 1400)}px`;
  }
});

function blockEl(b) {
  let el;
  switch (b.type) {
    case 'markdown': el = md(b.content); break;
    case 'mermaid': el = mermaidEl(b.content); break;
    case 'html': el = frameEl(b.content); break;
    case 'image': el = h('img', { src: b.src, alt: b.alt, loading: 'lazy' }); break;
    case 'code': {
      const code = h('code', { class: `language-${b.lang}` }, b.code);
      highlight(code);
      el = h('div', { class: 'code' },
        (b.title || b.file) && h('div', { class: 'code-head' }, b.title || '', b.file && h('span', { class: 'muted' }, ` ${b.file}`)),
        h('pre', {}, code));
      break;
    }
    case 'table':
      el = h('div', { class: 'table-wrap' }, h('table', {},
        h('thead', {}, h('tr', {}, b.table.headers.map((x) => h('th', {}, x)))),
        h('tbody', {}, b.table.rows.map((r, i) => h('tr', { class: b.table.highlights.includes(i) ? 'hl' : null }, r.map((c) => h('td', {}, c)))))));
      break;
    case 'chart': {
      const canvas = h('canvas');
      el = h('div', { class: 'chart' }, canvas);
      if (window.Chart) requestAnimationFrame(() => new Chart(canvas, structuredClone(b.chart)));
      else el.append(h('pre', { class: 'plain' }, JSON.stringify(b.chart, null, 2)));
      break;
    }
    default: el = h('pre', { class: 'plain' }, JSON.stringify(b, null, 2));
  }
  return h('figure', { class: `block block-${b.type}` }, el, b.caption && h('figcaption', { class: 'muted' }, b.caption));
}

// ---------- questions ----------

const isChoice = (q) => q.type === 'single' || q.type === 'multi';
const isSel = (q, label) => {
  const a = draft.answers[q.id];
  return q.type === 'multi' ? Array.isArray(a) && a.includes(label) : a === label;
};

function toggle(q, label) {
  if (q.type === 'multi') {
    const a = Array.isArray(draft.answers[q.id]) ? draft.answers[q.id] : [];
    draft.answers[q.id] = a.includes(label) ? a.filter((x) => x !== label) : [...a, label];
  } else {
    draft.answers[q.id] = draft.answers[q.id] === label ? null : label;
  }
  saveDraft();
  document.querySelectorAll(`[id="q-${CSS.escape(q.id)}"] .opt[data-label]`).forEach((el) => {
    const s = isSel(q, el.dataset.label);
    el.classList.toggle('sel', s);
    el.setAttribute('aria-checked', String(s));
  });
}

function autoColumns(q, n) {
  if (q.columns) return q.columns;
  if (q.layout !== 'cards') return 1;
  return n <= 3 ? n : n === 4 ? 2 : 3;
}

function optionsEl(q) {
  const multi = q.type === 'multi';
  if (draft.answers[q.id] === undefined && q.preselect) {
    const rec = q.options.filter((o) => o.recommended).map((o) => o.label);
    if (rec.length) draft.answers[q.id] = multi ? rec : rec[0];
  }
  const skeletons = q.pending && q.pending.kind === 'generate' ? q.pending.count : 0;
  const wrap = h('div', {
    class: `options ${q.layout}`,
    role: multi ? 'group' : 'radiogroup',
    'aria-label': q.question,
    style: `--cols:${autoColumns(q, q.options.length + skeletons)}`,
  });
  q.options.forEach((o) => wrap.append(optionEl(q, o)));
  for (let i = 0; i < skeletons; i++) wrap.append(h('div', { class: 'opt skeleton' }, h('span', { class: 'muted' }, `${agentName} is drafting an option…`)));
  return wrap;
}

function optionEl(q, o) {
  const sel = isSel(q, o.label);
  const cards = q.layout === 'cards';
  const el = h('div', {
    class: `opt${sel ? ' sel' : ''}${o.recommended ? ' rec' : ''}`,
    role: q.type === 'multi' ? 'checkbox' : 'radio',
    'aria-checked': String(sel),
    tabindex: 0,
    'data-label': o.label,
    onclick: (e) => { if (!e.target.closest('textarea,input,button,a,select')) toggle(q, o.label); },
    onkeydown: (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && e.target === el) { e.preventDefault(); toggle(q, o.label); }
    },
  },
  h('div', { class: 'opt-head' },
    h('span', { class: 'mark', 'aria-hidden': 'true' }),
    h('span', { class: 'opt-label' }, o.label),
    o.recommended && h('span', { class: 'badge rec' }, 'Recommended'),
    h('button', { type: 'button', class: 'link ask-opt', title: `Ask ${agentName} about this option`, onclick: () => openForm(q, 'ask', o.label) }, 'Ask')),
  o.description && h('div', { class: 'opt-desc muted' }, o.description),
  o.preview.length > 0 && h('div', { class: 'preview' }, o.preview.map(blockEl)),
  o.aside && h('div', { class: 'aside' }, o.aside),
  cards && h('textarea', {
    class: 'fb', rows: 1, 'data-key': `f:${q.id}:${o.label}`, placeholder: 'Feedback on this option…',
    value: (draft.feedback[q.id] || {})[o.label] || '',
    oninput: (e) => { (draft.feedback[q.id] ||= {})[o.label] = e.target.value; saveDraft(); },
  }));
  return el;
}

function threadEl(q) {
  const asking = q.pending && q.pending.kind === 'ask';
  if (!q.thread.length && !asking) return h('div', { class: 'thread-slot' });
  return h('div', { class: 'thread-slot thread' },
    q.thread.map((m) => (m.role === 'user'
      ? h('div', { class: 'msg user' }, m.option && h('div', { class: 'about muted' }, `about “${m.option}”`), h('div', {}, m.text))
      : h('div', { class: 'msg assistant' }, md(m.markdown)))),
    asking && h('div', { class: 'msg assistant typing muted' }, `${agentName} is thinking…`));
}

function toolsEl(q) {
  const st = (ui[q.id] ||= {});
  const busy = !!q.pending;
  return h('div', { class: 'tools-slot tools' },
    h('div', { class: 'tool-buttons' },
      isChoice(q) && h('button', { type: 'button', disabled: busy, onclick: () => openForm(q, st.gen ? null : 'gen') }, '✦ More options'),
      h('button', { type: 'button', disabled: busy, onclick: () => openForm(q, st.ask && !st.option ? null : 'ask') }, `Ask ${agentName}`),
      busy && h('span', { class: 'muted' }, `waiting for ${agentName}…`)),
    !busy && st.gen && genForm(q, st),
    !busy && st.ask && askForm(q, st));
}

function openForm(q, which, option) {
  const st = (ui[q.id] ||= {});
  st.gen = which === 'gen';
  st.ask = which === 'ask';
  st.option = option;
  patchDynamic(q);
  document.querySelector(`[id="q-${CSS.escape(q.id)}"] .tools :is(textarea,input)`)?.focus();
}

function askForm(q, st) {
  const go = async () => {
    const message = input.value.trim();
    if (!message) return;
    st.ask = false;
    if (await send({ type: 'ask', questionId: q.id, option: st.option, message })) st.draft = '';
    else { st.ask = true; patchDynamic(q); }
  };
  const input = h('textarea', {
    rows: 2, 'data-key': `ask:${q.id}`, value: st.draft || '',
    placeholder: st.option ? `Ask about “${st.option}”…` : `Ask ${agentName} about this question…  (Enter sends, Shift+Enter newline)`,
    oninput: (e) => { st.draft = e.target.value; },
    onkeydown: (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); go(); } },
  });
  return h('div', { class: 'form' },
    st.option && h('span', { class: 'chip' }, st.option, h('button', { type: 'button', class: 'link', 'aria-label': 'Clear option', onclick: () => openForm(q, 'ask') }, '×')),
    input,
    h('button', { type: 'button', class: 'primary', onclick: go }, 'Send'));
}

function genForm(q, st) {
  const count = h('select', { 'aria-label': 'How many', onchange: (e) => { st.count = +e.target.value; } },
    [1, 2, 3].map((n) => h('option', { value: n, selected: n === (st.count || 2) }, String(n))));
  const go = () => {
    st.gen = false;
    send({ type: 'generate', questionId: q.id, count: +count.value, prompt: prompt.value.trim() });
  };
  const prompt = h('input', {
    type: 'text', 'data-key': `gen:${q.id}`, value: st.prompt || '',
    placeholder: 'Direction (optional), e.g. “more minimal”, “inline editing”',
    oninput: (e) => { st.prompt = e.target.value; },
    onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } },
  });
  return h('div', { class: 'form' }, h('label', {}, 'Generate ', count, ' more'), prompt, h('button', { type: 'button', class: 'primary', onclick: go }, 'Generate'));
}

function renderQuestion(q) {
  return h('section', { class: `q q-${q.type}${q.weight ? ` w-${q.weight}` : ''}`, id: `q-${q.id}` },
    h('div', { class: 'q-head' },
      h('h2', {}, q.question),
      q.weight === 'critical' && h('span', { class: 'badge crit' }, 'Key decision'),
      q.type === 'multi' && h('span', { class: 'muted small' }, 'pick any')),
    q.context && md(q.context),
    q.blocks.map(blockEl),
    isChoice(q) && optionsEl(q),
    q.type === 'text' && h('textarea', {
      class: 'answer', rows: 4, 'data-key': `a:${q.id}`, placeholder: 'Your answer…', value: draft.answers[q.id] || '',
      oninput: (e) => { draft.answers[q.id] = e.target.value; saveDraft(); },
    }),
    isChoice(q) && h('textarea', {
      class: 'note', rows: 1, 'data-key': `n:${q.id}`, placeholder: 'Other / clarification (optional)…', value: draft.notes[q.id] || '',
      oninput: (e) => { draft.notes[q.id] = e.target.value; saveDraft(); },
    }),
    threadEl(q),
    toolsEl(q));
}

function withFocus(container, fn) {
  const a = document.activeElement;
  const key = container && container.contains(a) && a.dataset ? a.dataset.key : null;
  const range = key ? [a.selectionStart, a.selectionEnd] : null;
  fn();
  if (!key) return;
  const el = document.querySelector(`[data-key="${CSS.escape(key)}"]`);
  if (!el) return;
  el.focus();
  try { el.setSelectionRange(...range); } catch { /* not a text field */ }
}

function rerender(q) {
  const old = document.getElementById(`q-${q.id}`);
  withFocus(old, () => (old ? old.replaceWith(renderQuestion(q)) : $('#questions').append(renderQuestion(q))));
}

function patchDynamic(q) {
  const sec = document.getElementById(`q-${q.id}`);
  if (!sec) return rerender(q);
  withFocus(sec, () => {
    sec.querySelector(':scope > .thread-slot').replaceWith(threadEl(q));
    sec.querySelector(':scope > .tools-slot').replaceWith(toolsEl(q));
  });
}

const staticShape = (q) => JSON.stringify([q.question, q.context, q.blocks, q.options, q.pending && q.pending.kind === 'generate' ? q.pending.count : 0]);

// ---------- server sync ----------

function apply(msg) {
  if (msg.agentName) {
    agentName = msg.agentName;
    $('#conn').title = `Connection to ${agentName}`;
  }
  if (msg.title !== undefined) {
    document.title = msg.title;
    $('#title').textContent = msg.title;
    $('#description').replaceChildren(msg.description ? md(msg.description) : '');
  }
  for (const q of msg.questions || []) {
    const prev = questions.get(q.id);
    questions.set(q.id, q);
    if (prev && staticShape(prev) === staticShape(q)) patchDynamic(q);
    else rerender(q);
  }
  if (msg.status) setStatus(msg.status);
  updateProgress();
}

function connect() {
  const es = new EventSource(api('events'));
  const conn = $('#conn');
  es.onopen = () => { conn.textContent = 'connected'; conn.className = 'conn ok'; };
  es.onerror = () => { conn.textContent = 'reconnecting…'; conn.className = 'conn bad'; };
  es.onmessage = (e) => apply(JSON.parse(e.data));
}

async function send(body) {
  try {
    const r = await fetch(api('event'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, draft }),
    });
    if (!r.ok) throw new Error(await r.text());
    return true;
  } catch (e) {
    banner(`Could not reach ${agentName}: ${e.message}`, 'error');
    return false;
  }
}

function banner(text, kind) {
  const b = $('#banner');
  b.hidden = !text;
  b.textContent = text;
  b.className = `banner ${kind || ''}`;
}

function setStatus(status) {
  const text = {
    submitted: `Sent to ${agentName}. You can close this tab, or keep it open for follow-up questions.`,
    cancelled: `Session cancelled. ${agentName} was told not to act on it.`,
  }[status];
  banner(text || '', status);
  $('#submit').textContent = status === 'submitted' ? 'Submit again' : `Submit to ${agentName}`;
}

function updateProgress() {
  const asked = [...questions.values()].filter((q) => q.type !== 'info');
  const done = asked.filter((q) => {
    const a = draft.answers[q.id];
    return Array.isArray(a) ? a.length > 0 : typeof a === 'string' && a.trim() !== '';
  });
  $('#progress').textContent = asked.length ? `${done.length}/${asked.length} answered` : '';
}

$('#submit').addEventListener('click', () => send({ type: 'submit' }));
$('#cancel').addEventListener('click', () => {
  if (confirm(`Cancel this session? ${agentName} will be told not to act on it.`)) send({ type: 'cancel' });
});
addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send({ type: 'submit' }); }
});

connect();
