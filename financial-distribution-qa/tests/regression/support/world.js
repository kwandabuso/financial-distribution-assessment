'use strict';
const { setWorldConstructor, World } = require('@cucumber/cucumber');

class DistributionWorld extends World {
    constructor(options) {
        super(options);
        this.api = null;
        this.client = null;
        this.response = null;
    }
}
setWorldConstructor(DistributionWorld);
