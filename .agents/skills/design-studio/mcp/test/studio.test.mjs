// Run: node --test test/
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import http from 'node:http';
import readline from 'node:readline';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { normalizeSpec } from '../server/spec.mjs';

test('normalizeSpec: interview + deck shapes', () => {
  const s = normalizeSpec({
    questions: [
      { id: 'a', type: 'single', question: 'A?', options: ['x', 'y'], recommended: 'y' },
      { id: 'b', type: 'slide', title: 'B', options: [{ label: 'p', previewBlocks: [{ type: 'mermaid', content: 'graph LR; a-->b' }] }] },
      { id: 'c', type: 'info', question: 'C', media: { type: 'mermaid', mermaid: 'graph TD; x' } },
    ],
  });
  assert.equal(s.questions[0].layout, 'list');
  assert.equal(s.questions[0].options[1].recommended, true);
  assert.equal(s.questions[1].type, 'single');
  assert.equal(s.questions[1].layout, 'cards');
  assert.deepEqual(s.questions[2].blocks[0], { type: 'mermaid', content: 'graph TD; x', caption: undefined });

  const deck = normalizeSpec({ title: 'D', slides: [{ id: 's', title: 'S', options: [{ label: 'o', previewHtml: '<b>x</b>' }] }] });
  assert.equal(deck.questions[0].options[0].preview[0].type, 'html');
});

test('normalizeSpec: rejects bad input with useful messages', () => {
  const bad = (spec, re) => assert.throws(() => normalizeSpec(spec), re);
  bad({ questions: [] }, /non-empty "questions"/);
  bad({ questions: [{ id: 'a', type: 'single', question: 'A', options: ['x'], recommended: 'z' }] }, /recommended "z" is not one/);
  bad({ questions: [{ id: 'a', type: 'slide', question: 'A', options: ['plain'] }] }, /must have non-empty previewHtml or previewBlocks/);
  bad({ questions: [{ id: 'a', type: 'single', question: 'A', options: [{ label: 'x', previewHtml: '<i>', previewBlocks: [{ type: 'html', content: 'x' }] }] }] }, /not both/);
  bad({ questions: [{ id: 'a', question: 'A' }, { id: 'a', question: 'B' }] }, /duplicate question id/);
  bad({ questions: [{ id: 'a', type: 'info', question: 'A', media: { type: 'video' } }] }, /type must be one of/);
});

function startServer() {
  const proc = spawn(process.execPath, [fileURLToPath(new URL('../server/mcp.mjs', import.meta.url))], {
    env: { ...process.env, STUDIO_NO_OPEN: '1', STUDIO_CLOSE_GRACE_MS: '200' },
    stdio: ['pipe', 'pipe', 'inherit'],
  });
  const pending = new Map();
  readline.createInterface({ input: proc.stdout }).on('line', (line) => {
    const msg = JSON.parse(line);
    pending.get(msg.id)?.(msg);
  });
  let nextId = 1;
  const rpc = (method, params) => new Promise((resolve) => {
    const id = nextId++;
    pending.set(id, resolve);
    proc.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
  });
  const call = async (name, args) => {
    const r = await rpc('tools/call', { name, arguments: args });
    return { text: r.result.content[0].text, isError: !!r.result.isError };
  };
  return { proc, rpc, call };
}

const post = (url, body) => fetch(url.replace(/\?t=/, '/event?t='), {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});

test('stdio: present, wait expiry, generate, ask, submit, reopen, dynamic agentName', async (t) => {
  const { proc, rpc, call } = startServer();
  t.after(() => proc.kill());

  const init = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'codex-cli', version: '1.0' } });
  assert.equal(init.result.serverInfo.name, 'design-studio');
  const tools = (await rpc('tools/list')).result.tools.map((x) => x.name);
  assert.deepEqual(tools, ['present', 'await_response', 'update']);

  const err = await call('present', { spec: { questions: [] } });
  assert.ok(err.isError && /non-empty "questions"/.test(err.text));

  const spec = {
    title: 'T',
    questions: [
      { id: 'arch', type: 'slide', question: 'Arch?', options: [{ label: 'Mono', previewHtml: '<p>m</p>' }, { label: 'Micro', previewHtml: '<p>s</p>' }] },
      { id: 'n', type: 'text', question: 'Notes?' },
    ],
  };
  const opened = await call('present', { spec, wait_seconds: 0.2 });
  assert.match(opened.text, /No response yet/);
  const sid = opened.text.match(/session ([0-9a-f]+)/)[1];
  const url = opened.text.match(/(http:\/\/127\.0\.0\.1:\d+\/s\/\S+)/)[1];

  // Page and security checks
  assert.equal((await fetch(url)).status, 200);
  assert.equal((await fetch(url.replace(/t=.*/, 't=wrong'))).status, 404);
  const rebind = await new Promise((resolve) => http.get(url, { headers: { Host: 'evil.example' } }, (r) => { r.resume(); resolve(r.statusCode); }));
  assert.equal(rebind, 403);

  // Event queued while nobody waits is delivered to the next await
  assert.equal((await post(url, { type: 'generate', questionId: 'arch', count: 1, prompt: 'serverless' })).status, 200);
  const gen = await call('await_response', { session: sid, wait_seconds: 5 });
  assert.match(gen.text, /1 more option\(s\) for question "arch"/);
  assert.match(gen.text, /serverless/);

  const badAdd = await call('update', { session: sid, add_options: { questionId: 'arch', options: ['no preview'] }, wait_seconds: 0 });
  assert.ok(badAdd.isError, 'card questions need previews');

  // Waiting call is resolved by a browser event
  const waiting = call('update', { session: sid, add_options: { questionId: 'arch', options: [{ label: 'Lambda', previewHtml: '<p>l</p>' }] }, wait_seconds: 5 });
  await new Promise((r) => setTimeout(r, 100));
  await post(url, { type: 'ask', questionId: 'arch', option: 'Lambda', message: 'cold starts?' });
  const ask = await waiting;
  assert.match(ask.text, /Update pushed/);
  assert.match(ask.text, /option "Lambda"/);
  assert.match(ask.text, /cold starts\?/);

  const replied = call('update', { session: sid, reply: { questionId: 'arch', markdown: 'Fine with provisioned concurrency.' }, wait_seconds: 5 });
  await new Promise((r) => setTimeout(r, 100));
  await post(url, {
    type: 'submit',
    draft: { answers: { arch: 'Lambda', n: 'ship it', bogus: 'x' }, notes: { arch: '' }, feedback: { arch: { Mono: 'too coupled', Micro: '' } } },
  });
  const sub = await replied;
  assert.match(sub.text, /SUBMITTED/);
  const payload = JSON.parse(sub.text.slice(sub.text.indexOf('{'), sub.text.indexOf('\n\n', sub.text.indexOf('{'))));
  assert.deepEqual(payload, { answers: { arch: 'Lambda', n: 'ship it' }, optionFeedback: { arch: { Mono: 'too coupled' } } });

  // Follow-up round in the same tab
  const more = await call('update', { session: sid, add_questions: [{ id: 'db', question: 'DB?', options: ['pg', 'sqlite'] }], wait_seconds: 0 });
  assert.match(more.text, /Update pushed/);
  const dup = await call('update', { session: sid, add_questions: [{ id: 'db', question: 'again', options: ['x'] }], wait_seconds: 0 });
  assert.ok(dup.isError && /duplicate question id/.test(dup.text));

  // SSE snapshot carries dynamic agentName and assistant thread role
  const ac = new AbortController();
  const sse = await fetch(url.replace(/\?t=/, '/events?t='), { signal: ac.signal });
  const reader = sse.body.getReader();
  const first = new TextDecoder().decode((await reader.read()).value);
  const snap = JSON.parse(first.replace(/^data: /, ''));
  assert.equal(snap.agentName, 'Codex');
  assert.deepEqual(snap.questions.map((q) => q.id), ['arch', 'n', 'db']);
  assert.equal(snap.questions[0].thread.length, 2);
  assert.equal(snap.questions[0].thread[1].role, 'assistant');
  ac.abort();
  const closed = await call('await_response', { session: sid, wait_seconds: 5 });
  assert.match(closed.text, /tab was closed/);
});

test('stdio: image assets served only for spec-named image files', async (t) => {
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-'));
  fs.writeFileSync(path.join(dir, 'a.png'), Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64'));
  fs.writeFileSync(path.join(dir, 'secret.txt'), 'nope');
  const { proc, call } = startServer();
  t.after(() => { proc.kill(); fs.rmSync(dir, { recursive: true }); });

  const bad = await call('present', { spec: { questions: [{ id: 'i', question: 'I', media: { type: 'image', src: path.join(dir, 'secret.txt') } }] }, wait_seconds: 0 });
  assert.ok(bad.isError && /only .* files can be shown/.test(bad.text));

  const ok = await call('present', { spec: { questions: [{ id: 'i', question: 'I', media: { type: 'image', src: path.join(dir, 'a.png') } }] }, wait_seconds: 0 });
  const url = ok.text.match(/(http:\/\/127\.0\.0\.1:\d+\/s\/\S+)/)[1];
  const ac = new AbortController();
  const sse = await fetch(url.replace(/\?t=/, '/events?t='), { signal: ac.signal });
  const snap = JSON.parse(new TextDecoder().decode((await sse.body.getReader().read()).value).replace(/^data: /, ''));
  ac.abort();
  const src = snap.questions[0].blocks[0].src;
  assert.match(src, /^\/s\/[0-9a-f]+\/a\/[0-9a-f]+\?t=/);
  assert.ok(!src.includes(dir), 'file path never reaches the page');
  const img = await fetch(new URL(src, url));
  assert.equal(img.status, 200);
  assert.equal(img.headers.get('content-type'), 'image/png');
});

test('stdio: a cancelled wait does not swallow the next user action', async (t) => {
  const { proc, rpc, call } = startServer();
  t.after(() => proc.kill());
  const opened = await call('present', { spec: { questions: [{ id: 'q', question: 'Q', options: ['a', 'b'] }] }, wait_seconds: 0 });
  const sid = opened.text.match(/session ([0-9a-f]+)/)[1];
  const url = opened.text.match(/(http:\/\/127\.0\.0\.1:\d+\/s\/\S+)/)[1];

  rpc('tools/call', { name: 'await_response', arguments: { session: sid, wait_seconds: 30 } });
  await new Promise((r) => setTimeout(r, 100));
  proc.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/cancelled', params: { requestId: 2 } })}\n`);
  await new Promise((r) => setTimeout(r, 100));
  await post(url, { type: 'submit', draft: { answers: { q: 'b' } } });
  const res = await call('await_response', { session: sid, wait_seconds: 5 });
  assert.match(res.text, /SUBMITTED/);
  assert.match(res.text, /"q": "b"/);
});
