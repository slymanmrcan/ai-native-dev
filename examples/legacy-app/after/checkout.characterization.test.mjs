import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import test from 'node:test';
import { handleLegacyRequest } from '../before/server.mjs';
import { handleAfterRequest } from './server.mjs';

async function invokeCheckout(handler, rawBody) {
  const serialized = typeof rawBody === 'string' ? rawBody : JSON.stringify(rawBody);
  const req = Readable.from([serialized]);
  req.method = 'POST';
  req.url = '/checkout';

  let status = 200;
  let body = '';
  const res = {
    writeHead(code) {
      status = code;
    },
    end(chunk = '') {
      body += chunk;
    },
  };

  await handler(req, res);
  return { status, json: JSON.parse(body) };
}

test('characterization: legacy empty-cart contract stays intact in AFTER', async () => {
  const before = await invokeCheckout(handleLegacyRequest, { items: [] });
  const after = await invokeCheckout(handleAfterRequest, { items: [] });

  assert.equal(before.status, 400);
  assert.deepEqual(before.json, { err: 'EMPTY_CART' });
  assert.equal(after.status, 400);
  assert.deepEqual(after.json, { err: 'EMPTY_CART' });
});

test('regression proof: BEFORE produces negative total on FLAT50; AFTER clamps at 0', async () => {
  const payload = { items: [{ price: 30, qty: 1 }], coupon: 'FLAT50' };

  const before = await invokeCheckout(handleLegacyRequest, payload);
  assert.equal(before.json.total, -20); // Legacy bug kanıtı

  const after = await invokeCheckout(handleAfterRequest, payload);
  assert.equal(after.status, 200);
  assert.equal(after.json.status, 'ok');
  assert.equal(after.json.discount, 30);
  assert.equal(after.json.total, 0);
});

test('regression proof: AFTER eliminates floating-point drift on SAVE20', async () => {
  const payload = { items: [{ price: 19.99, qty: 1 }], coupon: 'SAVE20' };

  const after = await invokeCheckout(handleAfterRequest, payload);
  assert.equal(after.status, 200);
  assert.equal(after.json.subtotal, 19.99);
  assert.equal(after.json.discount, 4);
  assert.equal(after.json.total, 15.99);
});

test('security regression: BEFORE leaks stack trace on bad JSON; AFTER returns clean 400', async () => {
  const before = await invokeCheckout(handleLegacyRequest, '{broken');
  assert.equal(before.status, 500);
  assert.ok(typeof before.json.stack === 'string');

  const after = await invokeCheckout(handleAfterRequest, '{broken');
  assert.equal(after.status, 400);
  assert.deepEqual(after.json, { err: 'INVALID_JSON' });
  assert.equal(after.json.stack, undefined);
});
