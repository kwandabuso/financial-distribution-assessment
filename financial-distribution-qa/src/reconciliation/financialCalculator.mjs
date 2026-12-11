// Exact monetary arithmetic: cents and rational fee fractions, no floating-point comparisons.
export function cents(value) {
    if (!/^-?\d+\.\d{2}$/.test(value)) {
        throw Error(`Invalid money: ${value}`);
    }
    return BigInt(value.replace('.', ''));
}

export function expected(gross, fee) {
    if (!/^(?:0(?:\.\d+)?|1(?:\.0+)?)$/.test(fee)) {
        throw Error(`Invalid fee fraction: ${fee}`);
    }
    const [whole, fraction = ''] = fee.split('.');
    const denominator = 10n ** BigInt(fraction.length);
    const numerator = BigInt(whole + fraction);
    const net = gross * (denominator - numerator);
    const absolute = net < 0n ? -net : net;
    // Round the final net to integer cents, ties away from zero.
    return (net < 0n ? -1n : 1n) * ((2n * absolute + denominator) / (2n * denominator));
}

// Numeric conversion is for reporting only; reject values that cannot round-trip to cents.
export function money(value) {
    const amount = Number(value) / 100;
    if (!Number.isSafeInteger(Number(value)) || BigInt(Math.round(amount * 100)) !== value) {
        throw Error('Amount exceeds exact numeric reporting range');
    }
    return amount;
}
