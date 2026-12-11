import fs from 'node:fs';

// The supplied CSV format is unquoted. Reject unsupported syntax rather than misparse it.
export function readCsv(filename, headers) {
    const lines = fs.readFileSync(filename, 'utf8')
        .replace(/^\uFEFF/, '')
        .trimEnd()
        .split(/\r?\n/);
    if (lines.shift() !== headers.join(',')) {
        throw Error(`Unexpected headers: ${filename}`);
    }
    return lines.map((line, index) => {
        const cells = line.split(',');
        if (line.includes('"') || cells.length !== headers.length) {
            throw Error(`${filename}:${index + 2}: unsupported CSV row`);
        }
        const record = Object.fromEntries(headers.map((header, column) => [header, cells[column]]));
        if (!record.client_id.trim()) {
            throw Error(`${filename}:${index + 2}: Missing client ID`);
        }
        return { ...record, line: index + 2 };
    });
}
