'use strict';

const http = require('node:http');
const { URL } = require('node:url');
const distributions = require('./fixtures/distributions.json')
const config = require('../../config/config.cjs');

const knownClientIds = new Set(distributions.map(({ clientId }) => clientId));

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(body));
}

function handleRequest(req, res) {
  const url = new URL(req.url, 'http://localhost');

  if (url.pathname === '/health' && req.method === 'GET') {
    return sendJson(res, 200, { status: 'ok' });
  }

  if (url.pathname !== '/distribution-status') {
    return sendJson(res, 404, { error: 'Endpoint not found' });
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const clientIds = url.searchParams.getAll('clientId');
  const periods = url.searchParams.getAll('period');
  const clientId = clientIds[0];
  const period = periods[0];

  if (clientIds.length !== 1 || !clientId?.trim()) {
    return sendJson(res, 400, { error: 'Client ID is required exactly once' });
  }

  if (periods.length !== 1 || !period?.trim()) {
    return sendJson(res, 400, { error: 'Period is required exactly once' });
  }

  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) {
    return sendJson(res, 400, { error: 'Period must use YYYY-MM format' });
  }

  if (!knownClientIds.has(clientId)) {
    return sendJson(res, 404, { error: 'Client not found' });
  }

  const result = distributions.find(
    record => record.clientId === clientId && record.period === period
  );

  if (!result) {
    return sendJson(res, 404, { error: 'Distribution not found for this period' });
  }

  return sendJson(res, 200, result);
}

function createServer() {
  return http.createServer(handleRequest);
}

if (require.main === module) {
  const port = config.mock.standalonePort;
  createServer().listen(port, config.mock.host, () => {
    console.log(`Local mock distribution API running at http://127.0.0.1:${port}`);
  });
}

module.exports = { createServer };
