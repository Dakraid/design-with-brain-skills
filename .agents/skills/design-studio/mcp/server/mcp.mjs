#!/usr/bin/env node
// Zero-dependency MCP server (newline-delimited JSON-RPC over stdio). stdout is the protocol
// channel: log to stderr only.
import readline from 'node:readline';
import { loadSpec } from './spec.mjs';
import { applyUpdate, awaitEvent, createSession, getSession, setAgentName } from './studio.mjs';

const VERSION = '1.0.0';
const DEFAULT_WAIT = Number(process.env.STUDIO_WAIT_SECONDS) || 300;

const waitParam = {
  type: 'number',
  description: `Seconds to block for the user's next action (default ${DEFAULT_WAIT}, max 3600, 0 = return immediately). On expiry the tab stays open; call await_response to keep waiting.`,
};

const TOOLS = [
  {
    name: 'present',
    description: `Open an interactive design/decision page in the user's browser and wait for their response. Combines a visual design deck (side-by-side option cards with live HTML mockups, images/AI comps, mermaid diagrams, code, tables, charts) and a structured interview (single/multi choice, free text, info panels). While open the user can pick, comment, ask questions about any option, or request more options; each action returns with the exact follow-up call to make.

Spec: { title?, description?, questions: [Question] }  (a deck { title, slides: [...] } object also works; each slide becomes a "slide" question)
Question: { id, type: "single"|"multi"|"text"|"info"|"slide", question, context? (markdown), weight?: "critical"|"minor", columns?: 1-4, recommended?: label|label[], conviction?: "strong"|"slight", content?: {source, lang, file?, title?}, media?: Block|Block[], options?: Option[] }
Option: "label" | { label, description?, aside? (tradeoffs, \\n breaks), recommended?: true, content?: {source, lang}, previewBlocks?: Block[] | previewHtml?: string }
Block: {type:"html",content} | {type:"mermaid",content} | {type:"code",code,lang} | {type:"markdown",content} | {type:"image",src (abs/relative path or URL),alt?} | {type:"table",table:{headers,rows,highlights?}} | {type:"chart",chart:<Chart.js config>}; any block takes caption.
"slide" = single choice where every option needs previewBlocks or previewHtml; rendered as cards. HTML previews run in sandboxed iframes, so <script> works for interactive prototypes.
Load the design-studio skill for guidance on building distinct, equal-fidelity options.`,
    inputSchema: {
      type: 'object',
      properties: {
        spec: { type: 'object', description: 'The spec object described above.' },
        spec_path: { type: 'string', description: 'Alternative to spec: path to a JSON file holding it (relative image paths resolve against its folder).' },
        wait_seconds: waitParam,
      },
    },
  },
  {
    name: 'await_response',
    description: "Keep waiting for the user's next action in an open Design Studio session (after present/update returned 'no response yet', or later when the user says they are done).",
    inputSchema: {
      type: 'object',
      properties: { session: { type: 'string', description: 'Session id from present.' }, wait_seconds: waitParam },
      required: ['session'],
    },
  },
  {
    name: 'update',
    description: 'Push changes into an open Design Studio tab (live, no reload), then wait for the next user action. Use it to answer an "ask", fulfil a "generate more" request, swap options, or add follow-up questions (also after a submit: that reopens the session in the same tab). Fields combine in one call.',
    inputSchema: {
      type: 'object',
      properties: {
        session: { type: 'string' },
        reply: {
          type: 'object',
          description: 'Answer in the question\'s thread. Markdown; ```mermaid fences render as diagrams.',
          properties: { questionId: { type: 'string' }, markdown: { type: 'string' } },
          required: ['questionId', 'markdown'],
        },
        add_options: {
          type: 'object',
          description: 'Append options (same Option shape as present).',
          properties: { questionId: { type: 'string' }, options: { type: 'array', items: {} } },
          required: ['questionId', 'options'],
        },
        replace_options: {
          type: 'object',
          description: 'Replace all options of a question.',
          properties: { questionId: { type: 'string' }, options: { type: 'array', items: {} } },
          required: ['questionId', 'options'],
        },
        add_questions: { type: 'array', items: { type: 'object' }, description: 'Append new questions (same Question shape as present).' },
        wait_seconds: waitParam,
      },
      required: ['session'],
    },
  },
];

const json = (v) => JSON.stringify(v, null, 2);
const labels = (q) => q.options.map((o) => `"${o.label}"`).join(', ');

function cleanDraft(s) {
  const ids = new Set(s.questions.filter((q) => q.type !== 'info').map((q) => q.id));
  const keep = (obj, ok) => Object.fromEntries(Object.entries(obj || {}).filter(([k, v]) => ids.has(k) && ok(v)));
  const nonEmpty = (v) => (Array.isArray(v) ? v.length > 0 : typeof v === 'string' ? v.trim() !== '' : v != null);
  const feedback = keep(s.draft.feedback, (v) => v && typeof v === 'object');
  for (const k of Object.keys(feedback)) {
    feedback[k] = Object.fromEntries(Object.entries(feedback[k]).filter(([, v]) => nonEmpty(v)));
    if (!Object.keys(feedback[k]).length) delete feedback[k];
  }
  const out = { answers: keep(s.draft.answers, nonEmpty) };
  const notes = keep(s.draft.notes, nonEmpty);
  if (Object.keys(notes).length) out.notes = notes;
  if (Object.keys(feedback).length) out.optionFeedback = feedback;
  return out;
}

function describe(s, ev) {
  const head = `Design Studio session ${s.id} — ${s.url}`;
  const call = (fields) => `update {"session":"${s.id}", ${fields}}`;
  switch (ev.type) {
    case 'submit':
      return `${head}\nThe user SUBMITTED:\n${json(cleanDraft(s))}\n\nAct on these choices. "notes" are per-question remarks ("other"/clarifications); "optionFeedback" applies even to options they did not pick. The tab stays open: to ask follow-ups there, call ${call('"add_questions":[...]')}.`;
    case 'generate': {
      const q = ev.q;
      const shape = q.layout === 'cards' ? 'each with previewBlocks or previewHtml, like the existing ones' : 'strings or {label, description?, content?}';
      return `${head}\nThe user wants ${ev.count} more option(s) for question "${q.id}" (${q.question}).${ev.prompt ? `\nTheir direction: "${ev.prompt}"` : ''}\nExisting options: ${labels(q)}.\nCurrent answers: ${json(cleanDraft(s).answers)}\n\nNext: ${call(`"add_options":{"questionId":"${q.id}","options":[...]}`)} with ${ev.count} new option(s), ${shape}. Make them real alternatives, not variants of the existing ones.`;
    }
    case 'ask': {
      const q = ev.q;
      return `${head}\nThe user asks about question "${q.id}" (${q.question})${ev.option ? `, option "${ev.option}"` : ''}:\n> ${ev.message.replace(/\n/g, '\n> ')}\n\nOptions: ${labels(q) || '(none)'}\nCurrent answers: ${json(cleanDraft(s).answers)}\n\nNext: ${call(`"reply":{"questionId":"${q.id}","markdown":"..."}`)}. Investigate the codebase first if the question needs it. \`\`\`mermaid fences render as diagrams. Add add_options/replace_options in the same call if the discussion warrants new options.`;
    }
    case 'cancel':
      return `${head}\nThe user CANCELLED the session. Do not act on its answers; ask in chat how to proceed.`;
    case 'closed':
      return `${head}\nThe browser tab was closed without submitting. Last draft:\n${json(cleanDraft(s))}\nAsk the user in chat whether to continue; reopening the URL resumes the session.`;
    case 'waiting':
      return `${head}\nNo response yet; the tab is still open. Call await_response {"session":"${s.id}"} to keep waiting (or do other work and call it when the user says they are done).`;
    case 'superseded':
      return `${head}\nAnother call is now waiting on this session; this wait ended.`;
    default:
      return `${head}\nWait cancelled.`;
  }
}

const waitMs = (a) => Math.min(Math.max(Number(a.wait_seconds ?? DEFAULT_WAIT), 0), 3600) * 1000;

async function respond(s, args, signal, prefix = '') {
  const ms = waitMs(args);
  if (ms === 0) return `${prefix}${describe(s, { type: 'waiting' })}`;
  return prefix + describe(s, await awaitEvent(s, ms, signal));
}

async function callTool(name, args, signal) {
  if (name === 'present') {
    const input = args.spec ?? args.spec_path;
    if (input === undefined) throw new Error('pass spec (object) or spec_path');
    const { spec, baseDir } = loadSpec(input);
    const s = await createSession(spec, baseDir);
    return respond(s, args, signal, `Opened in the browser (if no tab appeared, give the user this URL): ${s.url}\n\n`);
  }
  if (name === 'await_response') return respond(getSession(args.session), args, signal);
  if (name === 'update') {
    const s = getSession(args.session);
    applyUpdate(s, args);
    return respond(s, args, signal, 'Update pushed to the tab.\n\n');
  }
  throw new Error(`unknown tool "${name}"`);
}

const write = (msg) => process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', ...msg })}\n`);
const inflight = new Map();

async function onMessage({ id, method, params }) {
  if (method === 'notifications/cancelled') return inflight.get(params?.requestId)?.abort();
  if (id === undefined) return;
  if (method === 'initialize') {
    setAgentName(params?.clientInfo?.name);
    return write({
      id,
      result: {
        protocolVersion: params?.protocolVersion ?? '2025-06-18',
        capabilities: { tools: {} },
        serverInfo: { name: 'design-studio', version: VERSION },
        instructions: 'Design Studio opens a browser page where the user compares visual options (interactive HTML mockups, AI-generated comps, diagrams, code) and answers structured questions, and can ask you about options or request more. Prefer it over long chat Q&A when choices are easier to see than read, or when you need several decisions at once.',
      },
    });
  }
  if (method === 'ping') return write({ id, result: {} });
  if (method === 'tools/list') return write({ id, result: { tools: TOOLS } });
  if (method !== 'tools/call') return write({ id, error: { code: -32601, message: `method not found: ${method}` } });

  const ac = new AbortController();
  inflight.set(id, ac);
  let result;
  try {
    result = { content: [{ type: 'text', text: await callTool(params?.name, params?.arguments ?? {}, ac.signal) }] };
  } catch (e) {
    result = { content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true };
  } finally {
    inflight.delete(id);
  }
  if (!ac.signal.aborted) write({ id, result });
}

readline.createInterface({ input: process.stdin }).on('line', (line) => {
  let msg;
  try { msg = JSON.parse(line); } catch { return console.error('design-studio: bad JSON-RPC line'); }
  onMessage(msg).catch((e) => console.error('design-studio:', e));
}).on('close', () => process.exit(0));
