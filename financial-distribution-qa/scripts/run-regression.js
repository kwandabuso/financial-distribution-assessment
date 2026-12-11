'use strict';

const path = require('node:path');
const { spawn } = require('node:child_process');
const { createServer } = require('../src/mocks/server')
const config = require('../config/config.cjs');

async function run() {
  // Use an ephemeral localhost port: no collision with other development servers.
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, config.mock.host, resolve);
  });

  const { port } = server.address();
  const baseURL = `http://127.0.0.1:${port}`;
  const cwd = config.root;
  require('node:fs').mkdirSync(config.regressionReports, { recursive: true });
  const cucumberEntrypoint = path.join(cwd, 'node_modules', '@cucumber', 'cucumber', 'bin', 'cucumber.js');

  console.log(`Running Cucumber against the local mock API at ${baseURL}`);
  try {
    const child = spawn(process.execPath, [cucumberEntrypoint, '--config', 'cucumber.cjs', ...process.argv.slice(2)], {
      cwd,
      env: { ...process.env, MOCK_API_BASE_URL: baseURL },
      stdio: 'inherit',
      windowsHide: true
    });

    const exitCode = await new Promise((resolve, reject) => {
      child.once('error', reject);
      child.once('exit', (code, signal) => resolve(code ?? (signal ? 1 : 0)));
    });
    process.exitCode = exitCode;
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
