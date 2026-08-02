import assert from 'node:assert/strict';
import test from 'node:test';
import app from './index.js';

test('GET /health returns 200 and status payload', async () => {
  const response = await app.request('http://localhost/health');
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.data.status, 'ok');
  assert.equal(body.data.service, 'backend-api');
  assert.equal(body.error, null);
});
