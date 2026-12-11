import ExcelJS from 'exceljs';

export async function generateReport(rows, findings, summary, filename) {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Financial Distribution QA';
    const amountFormat = '#,##0.00;[Red](#,##0.00);0.00';
    const byId = new Map(rows.map(row => [row.id, row]));
    function sheet(name, columns, data, monetary = []) {
        const ws = workbook.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 1 }] });
        ws.columns = columns.map(([header, width]) => ({ header, width }));
        ws.addRows(data);
        ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF17365D' } };
        ws.getRow(1).height = 23;
        ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: ws.rowCount, column: columns.length } };
        for (const i of monetary) ws.getColumn(i).numFmt = amountFormat;
        ws.eachRow((row, i) => { if (i > 1) row.alignment = { vertical: 'top', wrapText: true }; });
        return ws;
    }
    const overview = sheet('Summary', [['Discrepancy type', 37], ['Count', 12], ['Affected client IDs', 44]], summary.map(r => [r.type, r.count, r.clients]));
    overview.addRow(['Total findings', findings.length, `${new Set(findings.map(r => r.id)).size} unique affected clients`]).font = { bold: true };
    sheet('Discrepancies', [['Type', 37], ['Client ID', 13], ['Source CSV lines', 19], ['Output CSV lines', 19], ['Expected', 17], ['Actual', 17], ['Client-level difference', 24]], findings.map(f => { const r = byId.get(f.id); return [f.type, f.id, f.sourceLines, f.outputLines, r.expected, r.actual, r.difference]; }), [5, 6, 7]);
    sheet('Client Reconciliation', [['Client ID', 13], ['Name', 19], ['Source count', 16], ['Output count', 16], ['Source CSV lines', 19], ['Output CSV lines', 19], ['Expected', 17], ['Recalculated', 17], ['Actual', 17], ['Difference', 17], ['Issues', 46], ['Result', 12]], rows.map(r => [r.id, r.name, r.sourceCount, r.outputCount, r.sourceLines, r.outputLines, r.expected, r.recalculated, r.actual, r.difference, r.issues.join('; '), r.issues.length ? 'FAIL' : 'PASS']), [7, 8, 9, 10]);
    // Report totals: recover integer cents from the existing presentation values.
    const sum = (key, absolute = false) => Number(rows.reduce((t, r) => { const n = BigInt(Math.round((r[key] ?? 0) * 100)); return t + (absolute && n < 0n ? -n : n); }, 0n)) / 100;
    sheet('Batch Reconciliation', [['Metric', 40], ['Value', 24]], [['Expected total', sum('expected')], ['Recalculated total', sum('recalculated')], ['Actual total', sum('actual')], ['Net difference', sum('difference')], ['Absolute client difference', sum('difference', true)]], [2]);
    await workbook.xlsx.writeFile(filename);
}
