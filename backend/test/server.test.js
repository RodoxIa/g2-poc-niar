import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { createApp } from '../src/server.js';

const servers = [];
afterEach(() => Promise.all(servers.splice(0).map((server) => new Promise((resolve) => server.close(resolve)))));

async function serve(options = {}) {
  const server = createApp(options).listen(0, '127.0.0.1');
  servers.push(server);
  await new Promise((resolve) => server.once('listening', resolve));
  return `http://127.0.0.1:${server.address().port}`;
}

test('health reports the configured provider and commands', async () => {
  const base = await serve({ env: { LLM_PROVIDER: 'anthropic', TRUST_PROXY_HOPS: '0' } });
  const response = await fetch(`${base}/health`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.provider, 'anthropic');
  assert.ok(body.commands.includes('ask'));
});

test('ask validates input and caps prompt length', async () => {
  let received = '';
  const routeFn = async (text) => {
    received = text;
    return { command: 'ask', reply: 'ok' };
  };
  const base = await serve({ env: { MAX_PROMPT_CHARS: '5', TRUST_PROXY_HOPS: '0' }, routeFn });

  const missing = await fetch(`${base}/ask`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(missing.status, 400);

  const valid = await fetch(`${base}/ask`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text: '123456789' }),
  });
  assert.equal(valid.status, 200);
  assert.equal(received, '12345');
});

test('ask rate limits repeated requests', async () => {
  const routeFn = async () => ({ command: 'ask', reply: 'ok' });
  const base = await serve({ env: { RATE_LIMIT_PER_MIN: '1', TRUST_PROXY_HOPS: '0' }, routeFn });
  const init = { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"text":"hello"}' };
  assert.equal((await fetch(`${base}/ask`, init)).status, 200);
  assert.equal((await fetch(`${base}/ask`, init)).status, 429);
});

test('stt stays disabled until a Whisper endpoint is configured', async () => {
  const base = await serve({ env: { TRUST_PROXY_HOPS: '0' } });
  const response = await fetch(`${base}/stt`, { method: 'POST', body: new Uint8Array([0, 1]) });
  assert.equal(response.status, 501);
});

test('stt rejects an empty audio body', async () => {
  const base = await serve({ env: { WHISPER_URL: 'http://localhost:9100', TRUST_PROXY_HOPS: '0' } });
  const response = await fetch(`${base}/stt`, {
    method: 'POST',
    headers: { 'content-type': 'application/octet-stream' },
    body: Buffer.alloc(0),
  });
  assert.equal(response.status, 400);
});
