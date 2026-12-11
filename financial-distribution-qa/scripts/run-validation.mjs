import path from 'node:path';
import config from '../config/config.cjs';
import { readCsv } from '../src/reconciliation/csvReader.mjs';
import { reconcile } from '../src/reconciliation/distributionValidator.mjs';
import { summarise, writeReports } from '../src/reporting/reconciliationReports.mjs';

async function main() {
    const source = readCsv(path.join(config.dataDir, 'source_calculations.csv'), [
        'client_id', 'client_name', 'source_amount', 'fee_pct', 'expected_net_amount',
    ]);
    const output = readCsv(path.join(config.dataDir, 'distribution_output.csv'), [
        'client_id', 'client_name', 'distributed_amount', 'status',
    ]);
    const results = summarise(reconcile(source, output));
    await writeReports(results, config.reconciliationReports, !process.argv.includes('--no-xlsx'));
    console.table(results.summary);
    console.log(`${results.findings.length} findings; ${results.rows.filter(row => row.issues.length).length} affected clients / ${results.rows.length}`);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
