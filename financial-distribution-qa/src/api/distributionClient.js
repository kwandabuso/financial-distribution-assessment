'use strict';

class DistributionClient {
    constructor(requestContext) {
        this.request = requestContext;
    }
    health() {
        return this.request.get('/health');
    }
    getDistribution(clientId, period) {
        const params = { clientId };
        if (period !== undefined) params.period = period;
        return this.request.get('/distribution-status', { params });
    }
}
module.exports = { DistributionClient };
