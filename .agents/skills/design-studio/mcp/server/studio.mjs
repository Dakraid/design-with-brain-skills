// Sessions + local HTTP/SSE server. One server per MCP process; each session is one browser tab.
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { allBlocks, assertUniqueIds, expandHome, normalizeOptions, normalizeQuestion } from './spec.mjs';

const UI_DIR = fileURLToPath(new URL('../ui/', import.meta.url));
const STATIC = { '/ui/app.js': 'text/javascript; charset=utf-8', '/ui/app.css': 'text/css; charset=utf-8' };
const IMAGE_TYPES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.avif': 'image/avif' };
const LOOPBACK = new Set(['127.0.0.1', 'localhost', '[::1]']);
const CLOSE_GRACE_MS = Number(process.env.STUDIO_CLOSE_GRACE_MS) || 60_000;
const MAX_BODY = 1_000_000;

const sessions = new Map();
let server;
let port;
let agentName = process.env.STUDIO_AGENT_NAME || 'Assistant';

export function setAgentName(name) {
  if (process.env.STUDIO_AGENT_NAME) return;
  if (typeof name !== 'string' || !name.trim()) return;
  const n = name.trim().toLowerCase();
  if (n.includes('claude')) agentName = 'Claude';
  else if (n.includes('antigravity') || n.includes('agy')) agentName = 'Antigravity';
  else if (n.includes('codex')) agentName = 'Codex';
  else if (n.includes('gemini')) agentName = 'Gemini';
  else if (n.includes('opencode')) agentName = 'OpenCode';
  else if (n.includes('kimi')) agentName = 'Kimi';
  else if (n.includes('zcode')) agentName = 'ZCode';
  else if (n === 'pi' || n.includes('pi-coding')) agentName = 'Pi';
  else agentName = name.trim().slice(0, 32);
}

async function ensureServer() {
  if (server) return;
  const s = http.createServer(handle);
  await new Promise((resolve, reject) => {
    s.once('error', reject);
    s.listen(Number(process.env.STUDIO_PORT) || 0, '127.0.0.1', resolve);
  });
  server = s;
  port = s.address().port;
}

export function getSession(id) {
  const s = sessions.get(id);
  if (!s) throw new Error(`unknown session "${id}". Open sessions: ${[...sessions.keys()].join(', ') || 'none'}`);
  return s;
}

export async function createSession(spec, baseDir) {
  await ensureServer();
  const s = {
    id: crypto.randomBytes(4).toString('hex'),
    token: crypto.randomBytes(16).toString('hex'),
    ...spec,
    status: 'open',
    queue: [],
    waiter: null,
    clients: new Set(),
    closeTimer: null,
    assets: new Map(),
    baseDir,
    draft: { answers: {}, notes: {}, feedback: {} },
  };
  s.questions.forEach((q) => resolveImages(s, q));
  s.url = `http://127.0.0.1:${port}/s/${s.id}?t=${s.token}`;
  sessions.set(s.id, s);
  if (!process.env.STUDIO_NO_OPEN) openBrowser(s.url);
  return s;
}

function openBrowser(url) {
  const [cmd, ...args] = process.env.BROWSER
    ? [process.env.BROWSER, url]
    : process.platform === 'darwin' ? ['open', url]
    : process.platform === 'win32' ? ['cmd', '/c', 'start', '', url]
    : ['xdg-open', url];
  try {
    spawn(cmd, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
  } catch { /* URL is in the tool result; the user can open it by hand */ }
}

// Only image files named in the spec are served, by random id, never by path.
function resolveImages(s, q) {
  for (const b of allBlocks(q)) {
    if (b.type !== 'image' || /^(https?:|data:)/i.test(b.src)) continue;
    const file = path.resolve(s.baseDir, expandHome(b.src));
    const type = IMAGE_TYPES[path.extname(file).toLowerCase()];
    if (!type) throw new Error(`image "${b.src}": only ${Object.keys(IMAGE_TYPES).join(' ')} files can be shown`);
    if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) throw new Error(`image "${b.src}": file not found (${file})`);
    const id = crypto.randomBytes(6).toString('hex');
    s.assets.set(id, { file, type });
    b.src = `/s/${s.id}/a/${id}?t=${s.token}`;
  }
}

// ---- events from the browser to the agent ----

function emit(s, ev) {
  if (s.waiter) {
    const w = s.waiter;
    s.waiter = null;
    w(ev);
  } else s.queue.push(ev);
}

export function awaitEvent(s, ms, signal) {
  if (s.queue.length) return Promise.resolve(s.queue.shift());
  s.waiter?.({ type: 'superseded' });
  return new Promise((resolve) => {
    const done = (ev) => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      if (s.waiter === done) s.waiter = null;
      resolve(ev);
    };
    const onAbort = () => done({ type: 'aborted' });
    const timer = setTimeout(() => done({ type: 'waiting' }), ms);
    signal?.addEventListener('abort', onAbort, { once: true });
    s.waiter = done;
  });
}

function snapshot(s) {
  return { title: s.title, description: s.description, status: s.status, agentName, questions: s.questions };
}

function broadcast(s, msg) {
  const data = `data: ${JSON.stringify(msg)}\n\n`;
  for (const res of s.clients) res.write(data);
}

function onClientEvent(s, b) {
  if (!b || typeof b !== 'object') throw new Error('body must be an object');
  if (b.draft && typeof b.draft === 'object') s.draft = b.draft;
  const q = b.questionId === undefined ? null : s.questions.find((x) => x.id === b.questionId);
  if (b.questionId !== undefined && !q) throw new Error('unknown questionId');
  switch (b.type) {
    case 'submit':
      s.status = 'submitted';
      emit(s, { type: 'submit', draft: s.draft });
      break;
    case 'cancel':
      s.status = 'cancelled';
      emit(s, { type: 'cancel' });
      break;
    case 'generate': {
      if (!q || q.options.length === 0) throw new Error('generate needs a choice question');
      const count = Math.min(Math.max(Number(b.count) || 1, 1), 4);
      const prompt = typeof b.prompt === 'string' ? b.prompt.slice(0, 2000) : '';
      q.pending = { kind: 'generate', count };
      emit(s, { type: 'generate', q, count, prompt });
      break;
    }
    case 'ask': {
      if (!q || typeof b.message !== 'string' || !b.message.trim()) throw new Error('ask needs questionId and message');
      const option = q.options.some((o) => o.label === b.option) ? b.option : undefined;
      const message = b.message.slice(0, 4000);
      q.thread.push({ role: 'user', text: message, option });
      q.pending = { kind: 'ask' };
      emit(s, { type: 'ask', q, option, message });
      break;
    }
    default:
      throw new Error('unknown event type');
  }
  broadcast(s, { status: s.status, questions: q ? [q] : undefined });
}

// ---- updates from the agent to the browser ----

// All inputs are validated before anything mutates, so a bad call leaves the session as it was.
export function applyUpdate(s, { reply, add_options, replace_options, add_questions }) {
  const findQ = (id) => {
    const q = s.questions.find((x) => x.id === id);
    if (!q) throw new Error(`unknown questionId "${id}". Questions: ${s.questions.map((x) => x.id).join(', ')}`);
    return q;
  };
  const choiceQ = (u, field) => {
    if (!u || typeof u !== 'object') throw new Error(`${field} must be an object with questionId`);
    const q = findQ(u.questionId);
    if (q.options.length === 0) throw new Error(`${field}: question "${q.id}" has no options (it is ${q.type})`);
    return q;
  };
  const ops = [];
  if (replace_options) {
    const q = choiceQ(replace_options, 'replace_options');
    const opts = normalizeOptions(replace_options.options, `Question "${q.id}"`, q.layout === 'cards');
    ops.push(() => { q.options = opts; q.pending = null; return q; });
  }
  if (add_options) {
    const q = choiceQ(add_options, 'add_options');
    const base = replace_options?.questionId === q.id ? [] : q.options;
    const opts = normalizeOptions(add_options.options, `Question "${q.id}"`, q.layout === 'cards', base);
    ops.push(() => { q.options.push(...opts); q.pending = null; return q; });
  }
  if (reply) {
    if (typeof reply.markdown !== 'string' || !reply.markdown.trim()) throw new Error('reply needs non-empty markdown');
    const q = findQ(reply.questionId);
    ops.push(() => { q.thread.push({ role: 'assistant', markdown: reply.markdown }); q.pending = null; return q; });
  }
  if (add_questions) {
    if (!Array.isArray(add_questions) || add_questions.length === 0) throw new Error('add_questions must be a non-empty array');
    const qs = add_questions.map((q, i) => normalizeQuestion(q, i));
    assertUniqueIds([...s.questions, ...qs]);
    qs.forEach((q) => resolveImages(s, q));
    ops.push(() => { s.questions.push(...qs); return qs; });
  }
  if (!ops.length) throw new Error('update needs at least one of: reply, add_options, replace_options, add_questions');
  const changed = new Map();
  for (const op of ops) [op()].flat().forEach((q) => changed.set(q.id, q));
  s.status = 'open'; // Agent acting on a submitted/cancelled session reopens it in the same tab
  broadcast(s, { status: s.status, questions: [...changed.values()] });
}

// ---- HTTP ----

function send(res, code, body, type = 'text/plain; charset=utf-8', headers = {}) {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store', ...headers });
  res.end(body);
}

function sendFile(res, file, type, headers) {
  fs.readFile(file, (err, data) => (err ? send(res, 404, 'not found') : send(res, 200, data, type, headers)));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(new Error('body too large'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch { reject(new Error('invalid JSON')); }
    });
    req.on('error', reject);
  });
}

function handle(req, res) {
  // Reject non-loopback Host headers (DNS rebinding).
  if (!LOOPBACK.has((req.headers.host || '').replace(/:\d+$/, ''))) return send(res, 403, 'forbidden host');
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'GET' && STATIC[url.pathname]) return sendFile(res, path.join(UI_DIR, path.basename(url.pathname)), STATIC[url.pathname]);

  const m = url.pathname.match(/^\/s\/([0-9a-f]+)(?:\/(events|event|a\/([0-9a-f]+)))?$/);
  const s = m && sessions.get(m[1]);
  const token = url.searchParams.get('t') || '';
  if (!s || token.length !== s.token.length || !crypto.timingSafeEqual(Buffer.from(token), Buffer.from(s.token))) {
    return send(res, 404, 'not found');
  }

  if (!m[2] && req.method === 'GET') return sendFile(res, path.join(UI_DIR, 'index.html'), 'text/html; charset=utf-8');
  if (m[3] && req.method === 'GET') {
    const a = s.assets.get(m[3]);
    return a ? sendFile(res, a.file, a.type, { 'Content-Security-Policy': 'sandbox' }) : send(res, 404, 'not found');
  }
  if (m[2] === 'events' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    res.write(`data: ${JSON.stringify(snapshot(s))}\n\n`);
    s.clients.add(res);
    clearTimeout(s.closeTimer);
    const ping = setInterval(() => res.write(': ping\n\n'), 20_000);
    req.on('close', () => {
      clearInterval(ping);
      s.clients.delete(res);
      if (s.clients.size) return;
      clearTimeout(s.closeTimer);
      s.closeTimer = setTimeout(() => {
        if (!s.clients.size && s.status === 'open') emit(s, { type: 'closed' });
      }, CLOSE_GRACE_MS);
    });
    return;
  }
  if (m[2] === 'event' && req.method === 'POST') {
    return readJson(req)
      .then((body) => {
        onClientEvent(s, body);
        send(res, 200, '{"ok":true}', 'application/json');
      })
      .catch((e) => send(res, 400, e.message));
  }
  send(res, 404, 'not found');
}
