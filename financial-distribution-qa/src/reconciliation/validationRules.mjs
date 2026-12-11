import { cents, expected } from './financialCalculator.mjs';

export function classify(source, output, expectedTotal, difference) {
    const issues = [];
    if (source.length > 1) issues.push('Duplicate source');
    if (source.some(record => cents(record.expected_net_amount) !== expected(cents(record.source_amount), record.fee_pct))) {
        issues.push('Source calculation mismatch');
    }
    // Structural discrepancies take precedence over amount classification to avoid double-counting.
    if (!source.length) issues.push('Unexpected distribution');
    else if (!output.length) issues.push('Missing distribution');
    else if (output.length > 1) issues.push('Duplicate distribution');
    else if (source.length === 1 && difference !== 0n) {
        if (expectedTotal < 0n) issues.push('Negative amount mismatch');
        else if (difference === 1n || difference === -1n) issues.push('Potential rounding discrepancy');
        else issues.push('Amount mismatch');
    }
    if (source.length && output.some(record => record.client_name !== source[0].client_name)) {
        issues.push('Client name mismatch');
    }
    if (output.some(record => record.status !== 'COMPLETED')) issues.push('Non-completed status (review)');
    return issues;
}
