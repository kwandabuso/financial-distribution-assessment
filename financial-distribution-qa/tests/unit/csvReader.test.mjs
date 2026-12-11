import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readCsv } from '../../src/reconciliation/csvReader.mjs';

function fixture(t, content) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-csv-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const file = path.join(dir, 'input.csv');
    fs.writeFileSync(file, content);
    return file;
}
const headers = ['client_id', 'client_name'];
test('CSV supports BOM and CRLF and preserves line numbers', t => {
    const file = fixture(t, '\uFEFFclient_id,client_name\r\nA,Client A\r\n');
    assert.deepEqual(readCsv(file, headers), [{ client_id: 'A', client_name: 'Client A', line: 2 }]);
});
test('CSV rejects wrong headers, malformed rows and blank client IDs', t => {
    for (const content of ['wrong,client_name\nA,B', 'client_id,client_name\nA', 'client_id,client_name\n,B', 'client_id,client_name\nA,"B,C"']) {
        assert.throws(() => readCsv(fixture(t, content), headers));
    }
});
