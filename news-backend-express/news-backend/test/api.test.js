import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

import { once } from 'node:events';

process.env.NODE_ENV = 'test';
process.env.CRON_SECRET = 'test-cron-secret';
process.env.ADMIN_KEY = 'test-admin-key';

const { default: app } = await import('../src/server.js');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await once(server, 'listening');

  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
});

test('GET /api/health returns successful response', async () => {
  const response = await fetch(`${baseUrl}/api/health`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
});

test('GET /api/categories returns categories', async () => {
  const response = await fetch(`${baseUrl}/api/categories`);
  const categories = await response.json();

  assert.equal(response.status, 200);
  assert.ok(Array.isArray(categories));
  assert.ok(categories.includes('Technology'));
});

test('GET /api/articles rejects unknown category', async () => {
  const response = await fetch(
    `${baseUrl}/api/articles?category=UnknownCategory`
  );

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    error: 'Unknown category'
  });
});

test('GET /api/articles/:id rejects invalid ID', async () => {
  const response = await fetch(`${baseUrl}/api/articles/invalid-id`);

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    error: 'Invalid id'
  });
});

test('GET /api/cron-refresh rejects missing authentication', async () => {
  const response = await fetch(`${baseUrl}/api/cron-refresh`);

  assert.equal(response.status, 401);
});

test('POST /api/refresh rejects missing admin key', async () => {
  const response = await fetch(`${baseUrl}/api/refresh`, {
    method: 'POST'
  });

  assert.equal(response.status, 401);
});
