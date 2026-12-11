'use strict';

const assert = require('node:assert/strict');
const { Given, When, Then } = require('@cucumber/cucumber');

Given('the local distribution API is available', async function () {
  const response = await this.client.health();
  assert.equal(response.status(), 200, 'Mock API health check failed');
  assert.deepEqual(await response.json(), { status: 'ok' });
});

When('I request the distribution for client {string} and period {string}', async function (clientId, period) {
  this.response = await this.client.getDistribution(clientId, period);
});

When('I request the distribution for client {string} without a period', async function (clientId) {
  this.response = await this.client.getDistribution(clientId);
});

Then('the HTTP response code should be {int}', function (expectedCode) {
  assert.ok(this.response, 'No response was captured by the preceding When step');
  assert.equal(this.response.status(), expectedCode);
  assert.match(this.response.headers()['content-type'] ?? '', /application\/json/);
});

Then(
  'the JSON response should identify client {string}, period {string}, status {string}, and amount {float}',
  async function (clientId, period, status, amount) {
    const body = await this.response.json();
    // Exact contract assertion: no missing/extra fields, no wrong client or amount.
    assert.deepEqual(body, { clientId, period, status, distributedAmount: amount });
    assert.ok(Number.isFinite(body.distributedAmount), 'Amount must be a finite JSON number');
  }
);

Then('the JSON error should be {string}', async function (message) {
  assert.deepEqual(await this.response.json(), { error: message });
});
