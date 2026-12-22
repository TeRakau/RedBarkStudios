import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/contact.mjs';

const valid = { name: 'Ana', email: 'ana@example.com', service: 'Website', message: 'I need a site — für my café.' };

async function submit(changes = {}, { headers = {}, allowed = true, sendError, method = 'POST' } = {}) {
  const sent = [];
  const env = {
    CONTACT_TO: 'inbox@example.com',
    LIMIT: { limit: async () => ({ success: allowed }) },
    EMAIL: { send: async mail => { if (sendError) throw sendError; sent.push(mail); return { messageId: '1' }; } },
  };
  const body = new URLSearchParams({ ...valid, ...changes });
  const request = new Request('https://redbarkstudios.com/api/contact', {
    method, headers: { Accept: 'application/json', ...headers }, body: method === 'POST' ? body : undefined });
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
