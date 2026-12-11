import fs from 'node:fs';
import path from 'node:path';

export function summarise(rows) {
    const findings = rows.flatMap(row => row.issues.map(type => ({
        type, id: row.id, sourceLines: row.sourceLines, outputLines: row.outputLines,
    })));
    const summary = Object.entries(Object.groupBy(findings, row => row.type)).map(([type, items]) => ({
        type, count: items.length, clients: items.map(row => row.id).join(', '),
    }));
    return { rows, findings, summary };
}

function csv(rows) {
    return rows.map(row => row.map(value => '"' + String(value ?? '').replaceAll('"', '""') + '"').join(',')).join('\n') + '\n';
}

export async function writeReports(results, directory, includeExcel = true) {
    const { rows, findings, summary } = results;
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, 'reconciliation.json'), JSON.stringify(results, null, 2));
    fs.writeFileSync(path.join(directory, 'summary.csv'), csv([
        ['Type', 'Count', 'Client IDs'],
        ...summary.map(row => [row.type, row.count, row.clients]),
    ]));
    fs.writeFileSync(path.join(directory, 'details.csv'), csv([
        ['Client ID', 'Name', 'Source count', 'Output count', 'Source CSV lines', 'Output CSV lines', 'Expected', 'Recalculated', 'Actual', 'Difference', 'Issues'],
        ...rows.map(row => [row.id, row.name, row.sourceCount, row.outputCount, row.sourceLines, row.outputLines, row.expected, row.recalculated, row.actual, row.difference, row.issues.join('; ')]),
    ]));
    if (includeExcel) {
        const { generateReport } = await import('./excelReportGenerator.mjs');
        await generateReport(rows, findings, summary, path.join(directory, 'distribution-validation.xlsx'));
    }
}
