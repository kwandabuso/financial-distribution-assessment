'use strict';
const { Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const { request } = require('playwright');
const { DistributionClient } = require('../../../src/api/distributionClient');
const config = require('../../../config/config.cjs');

setDefaultTimeout(config.mock.timeout);
Before(async function () {
    const baseURL = process.env.MOCK_API_BASE_URL;
    if (!baseURL) throw new Error('MOCK_API_BASE_URL is missing. Run tests via npm run task3.');
    this.api = await request.newContext({ baseURL, extraHTTPHeaders: { Accept: 'application/json' } });
    this.client = new DistributionClient(this.api);
});
After(async function () {
    await this.api?.dispose();
});
