process.env.JWT_SECRET = 'exp6-test-secret-that-is-long-enough-for-tests';
process.env.CLIENT_URL = 'http://localhost:5173';

const assert = require('node:assert/strict');
const { once } = require('node:events');
const mongoose = require('mongoose');
const test = require('node:test');
const app = require('../src/app');

test('API returns useful health, authorization, input and not-found responses without MongoDB', async (t) => {
  const server = app.listen(0);
  await once(server, 'listening');
  t.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const health = await fetch(`${baseUrl}/api/health`);
  assert.equal(health.status, 503);
  assert.deepEqual(await health.json(), { status: 'unavailable', database: 'disconnected' });

  for (const [method, path] of [
    ['POST', '/api/events'],
    ['PUT', '/api/events/64b7abdecf2160b649ab6085'],
    ['DELETE', '/api/events/64b7abdecf2160b649ab6085'],
  ]) {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: method === 'DELETE' ? undefined : JSON.stringify({ title: 'Blocked event' }),
    });
    assert.equal(response.status, 401);
    assert.match((await response.json()).message, /bearer token/i);
  }

  const missingProfileToken = await fetch(`${baseUrl}/api/auth/profile`);
  assert.equal(missingProfileToken.status, 401);

  const invalidRegistration = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(invalidRegistration.status, 400);
  assert.match((await invalidRegistration.json()).message, /Name is required/);

  const invalidLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'not-an-email', password: 'secret' }),
  });
  assert.equal(invalidLogin.status, 400);

  const invalidId = await fetch(`${baseUrl}/api/events/not-an-object-id`);
  assert.equal(invalidId.status, 400);
  assert.match((await invalidId.json()).message, /ID is invalid/);

  const invalidJson = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{',
  });
  assert.equal(invalidJson.status, 400);

  const missingRoute = await fetch(`${baseUrl}/api/does-not-exist`);
  assert.equal(missingRoute.status, 404);
});
