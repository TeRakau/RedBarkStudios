import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/contact.mjs';

const valid = { name: 'Ana', email: 'ana@example.com', service: 'Website', message: 'I need a site — für my café.' };

async function submit(changes = {}, { headers = {}, allowed = true, sendError, method = 'POST', env: extra = {} } = {}) {
  const sent = [];
  const env = {
    CONTACT_TO: 'inbox@example.com',
    ...extra,
    LIMIT: { limit: async () => ({ success: allowed }) },
    EMAIL: { send: async mail => { if (sendError) throw sendError; sent.push(mail); return { messageId: '1' }; } },
  };
  const body = new URLSearchParams({ ...valid, ...changes });
  const request = new Request('https://redbarkstudios.com/api/contact', {
    method, headers: { Accept: 'application/json', Origin: 'https://redbarkstudios.com', ...headers }, body: method === 'POST' ? body : undefined });
  return { response: await worker.fetch(request, env), sent };
}

test('emails a valid message with the visitor as reply-to', async () => {
  const { response, sent } = await submit();
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, 'inbox@example.com');
  assert.equal(sent[0].replyTo, 'ana@example.com');
  assert.match(sent[0].text, /Needs: Website\n\nI need a site — für my café\./);
});

test('redirects to the thank-you page without JavaScript', async () => {
  const { response, sent } = await submit({}, { headers: { Accept: 'text/html' } });
  assert.equal(response.status, 303);
  assert.equal(response.headers.get('Location'), 'https://redbarkstudios.com/thanks.html');
  assert.equal(sent.length, 1);
});

test('rejects bad input without sending', async () => {
  for (const [changes, options, status] of [
    [{ name: ' ' }, {}, 400],
    [{ message: '' }, {}, 400],
    [{ email: 'nope' }, {}, 400],
    [{ email: 'a@b.co\r\nBcc: x@y.co' }, {}, 400],
    [{ message: 'x'.repeat(5001) }, {}, 400],
    [{ message: 'Best CASINO deals' }, {}, 422],
    [{}, { headers: { Origin: 'https://evil.example' } }, 403],
    [{}, { allowed: false }, 429],
    [{}, { method: 'GET' }, 405],
  ]) {
    const { response, sent } = await submit(changes, options);
    assert.equal(response.status, status);
    assert.equal((await response.json()).success, false);
    assert.equal(sent.length, 0);
  }
});

test('drops honeypot messages quietly', async () => {
  const { response, sent } = await submit({ _honey: 'bot' });
  assert.equal(response.status, 200);
  assert.equal(sent.length, 0);
});

test('allows ordinary words that contain a blocked word', async () => {
  const { sent } = await submit({ message: 'I am a specialist baker.' });
  assert.equal(sent.length, 1);
});

test('reports a failed send', async () => {
  const { response } = await submit({}, { sendError: Object.assign(new Error('x'), { code: 'E_DELIVERY_FAILED' }) });
  assert.equal(response.status, 502);
  assert.equal((await response.json()).success, false);
});

const rejected = async (changes, options, status) => {
  const { response, sent } = await submit(changes, options);
  assert.equal(response.status, status, JSON.stringify(changes));
  assert.equal(sent.length, 0);
};

test('blocks the two spam messages this site received', async () => {
  await rejected({ name: 'Hello http://redbarkstudios.com/fekal0911 Admin', email: 'bot@example.com',
    message: 'To the http://redbarkstudios.com/fekal0911 Administrator' }, {}, 422);
  await rejected({ name: 'Sample Mkt', message: 'Hi redbarkstudios.com,\n\nWe identified some potential SEO , AEO & SMM improvement areas on your website that could be limiting organic traffic and search rankings.\n\nWe would love to help you address these gaps and improve your online visibility. If interested. May I send you a quote/package/proposal ?' }, {}, 422);
});

test('blocks a raw post without an Origin header', async () => {
  await rejected({}, { headers: { Origin: '' } }, 403);
});

test('rejects other synthetic spam', async () => {
  await rejected({ name: 'Visit www.example.ru' }, {}, 422);
  await rejected({ name: 'deals example.xyz' }, {}, 422);
  await rejected({ name: 'Ana\r\nBcc: x@y.co' }, {}, 400);
  await rejected({ service: 'Free money' }, {}, 400);
  await rejected({ _elapsed: '900' }, {}, 422);
  await rejected({ _elapsed: 'abc' }, {}, 422);
  await rejected({ email: 'a@b..com' }, {}, 400);
  await rejected({ message: 'http://x.example '.repeat(11) }, {}, 422);
});

test('lets real enquiries through', async () => {
  for (const changes of [
    { name: "Zoë O'Brien-Nguyễn Jr.", email: 'zoe.b+work@gmail.com', _elapsed: '45000' },
    { message: 'Can you improve our SEO? We noticed some issues and want better search rankings. May I send you our brief?' },
    { message: 'My videos: https://youtube.com/watch?v=abc and https://drive.google.com/x and www.example.co.nz' },
    { email: 'jose@empresa.com.mx', message: 'Necesito una página web para mi negocio.' },
  ]) {
    const { response, sent } = await submit(changes);
    assert.equal(response.status, 200, JSON.stringify(changes));
    assert.equal(sent.length, 1);
  }
});

test('requires a valid Turnstile token once the secret is set', async t => {
  let verdict = true, calls = 0;
  t.mock.method(globalThis, 'fetch', async () => { calls++; if (verdict === null) throw new Error('down'); return Response.json({ success: verdict }); });
  const env = { TURNSTILE_SECRET: 's' };
  await rejected({}, { env }, 403);
  assert.equal(calls, 0);
  const ok = await submit({ 'cf-turnstile-response': 't' }, { env });
  assert.equal(ok.sent.length, 1);
  verdict = false;
  await rejected({ 'cf-turnstile-response': 't' }, { env }, 403);
  verdict = null;
  await rejected({ 'cf-turnstile-response': 't' }, { env }, 503);
});

test('sends a repeated message only once', async t => {
  const store = new Map();
  globalThis.caches = { default: { match: async k => store.get(k), put: async (k, v) => { store.set(k, v); } } };
  t.after(() => { delete globalThis.caches; });
  assert.equal((await submit()).sent.length, 1);
  const again = await submit();
  assert.equal(again.response.status, 200);
  assert.equal(again.sent.length, 0);
});

test('logs the reason without personal data', async t => {
  const log = t.mock.method(console, 'log', () => {});
  await submit({ name: 'www.example.com', email: 'private@example.com' });
  assert.deepEqual(log.mock.calls.map(c => c.arguments), [['contact rejected: name-url']]);
});
