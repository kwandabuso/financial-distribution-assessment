import { test } from 'node:test';
import assert from 'node:assert/strict';
import api from '../../src/api/distributionClient.js';

test('API client forwards query parameters and omits a missing period', async () => {
    const calls = [];
    const client = new api.DistributionClient({ get: async (...args) => { calls.push(args); } });
    await client.health();
    await client.getDistribution('C102', '2026-06');
    await client.getDistribution('C102');
    assert.deepEqual(calls, [
        ['/health'],
        ['/distribution-status', { params: { clientId: 'C102', period: '2026-06' } }],
        ['/distribution-status', { params: { clientId: 'C102' } }],
    ]);
});
