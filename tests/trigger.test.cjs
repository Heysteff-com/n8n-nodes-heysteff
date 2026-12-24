const { test } = require('node:test');
const assert = require('node:assert/strict');
const { HeysteffTrigger } = require('../dist/nodes/HeysteffTrigger/HeysteffTrigger.node.js');
test('dos activaciones conservan una suscripción y la baja olvida el secreto', async () => {
  const methods = new HeysteffTrigger().webhookMethods.default;
  const data = {}, calls = [];
  const url = 'https://example.invalid/test';
  const ctx = {
    getWorkflowStaticData: () => data, getNodeWebhookUrl: () => url,
    getNodeParameter: () => ['message:received'], getCredentials: async () => ({}),
    helpers: { httpRequestWithAuthentication: async (_, request) => {
      calls.push(request.method);
      if (request.method === 'POST') return { data: { id: 'w', secret: 'fixture' } };
      if (request.method === 'GET') return { data: [{ id: 'w', url }] };
      if (request.method === 'DELETE') return {};
      throw new Error('unexpected');
    } },
  };
  for (let i = 0; i < 2; i++) {
    if (!await methods.checkExists.call(ctx)) assert.equal(await methods.create.call(ctx), true);
  }
  assert.equal(await methods.delete.call(ctx), true);
  assert.equal(await methods.delete.call(ctx), true);
  assert.deepEqual(data, {});
  assert.deepEqual(calls, ['POST', 'GET', 'DELETE']);
});
