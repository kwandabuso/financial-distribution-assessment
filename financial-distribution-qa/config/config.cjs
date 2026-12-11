const path = require('node:path');
const root = path.resolve(__dirname, '..');
module.exports = {
    root,
    dataDir: path.join(root, 'data'),
    reconciliationReports: path.join(root, 'reports', 'task1'),
    regressionReports: path.join(root, 'reports', 'task3'),
    mock: { host: '127.0.0.1', standalonePort: Number(process.env.PORT || 3100), timeout: 10000 },
};
