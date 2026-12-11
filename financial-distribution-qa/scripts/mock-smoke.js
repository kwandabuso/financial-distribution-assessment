const assert = require('node:assert/strict');
const { createServer } = require('../src/mocks/server')
const config = require('../config/config.cjs');
async function run() {
    const server = createServer();
    await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(0, config.mock.host, resolve);
    });
    try {
        const base = `http://127.0.0.1:${server.address().port}`;
        const cases = [
            ['clientId=C102&period=2026-06', 200, {clientId:'C102',period:'2026-06',status:'COMPLETED',distributedAmount:4606.24}],
            ['clientId=C113&period=2026-04', 200, {clientId:'C113',period:'2026-04',status:'PENDING',distributedAmount:3234}],
            ['clientId=C120&period=2026-06', 200, {clientId:'C120',period:'2026-06',status:'FAILED',distributedAmount:0}],
            ['clientId=INVALID&period=2026-06', 404, {error:'Client not found'}],
            ['clientId=C102', 400, {error:'Period is required exactly once'}]
        ];
        for (const [query, status, body] of cases) {
            const response = await fetch(`${base}/distribution-status?${query}`);
            assert.equal(response.status, status);
            assert.deepEqual(await response.json(), body);
        }
        console.log('5/5 direct mock HTTP checks passed (not Cucumber).');
    } finally { await new Promise(resolve => server.close(resolve)); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
