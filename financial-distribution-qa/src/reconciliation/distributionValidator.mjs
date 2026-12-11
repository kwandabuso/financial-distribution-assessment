import { cents, expected, money } from './financialCalculator.mjs';
import { classify } from './validationRules.mjs';

function group(rows) {
    const groups = new Map();
    for (const record of rows) {
        if (!groups.has(record.client_id)) groups.set(record.client_id, []);
        groups.get(record.client_id).push(record);
    }
    return groups;
}

export function reconcile(source, output) {
    const sourceGroups = group(source);
    const outputGroups = group(output);
    const rows = [];
    for (const id of new Set([...sourceGroups.keys(), ...outputGroups.keys()])) {
        const a = sourceGroups.get(id) || [];
        const b = outputGroups.get(id) || [];
        const exp = a.reduce((total, record) => total + cents(record.expected_net_amount), 0n);
        const calc = a.reduce((total, record) => total + expected(cents(record.source_amount), record.fee_pct), 0n);
        const act = b.reduce((total, record) => total + cents(record.distributed_amount), 0n);
        const delta = act - exp;
        const issues = classify(a, b, exp, delta);
        rows.push({
            id,
            name: (a[0] || b[0]).client_name,
            sourceCount: a.length,
            outputCount: b.length,
            sourceLines: a.map(record => record.line).join(', '),
            outputLines: b.map(record => record.line).join(', '),
            expected: a.length ? money(exp) : null,
            recalculated: a.length ? money(calc) : null,
            actual: b.length ? money(act) : null,
            difference: money(delta),
            issues,
        });
    }
    return rows;
}
