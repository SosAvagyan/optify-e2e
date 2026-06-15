'use strict';
const { BeforeAll, AfterAll, Before, After, setDefaultTimeout, Status } = require('@cucumber/cucumber');
const { chromium } = require('playwright');
const env = require('./env');

setDefaultTimeout(env.defaultTimeout);

let browser;

BeforeAll(async function () {
  browser = await chromium.launch({ headless: env.headless, slowMo: env.slowMo });
});

AfterAll(async function () {
  if (browser) await browser.close();
});

Before(async function () {
  this.context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  this.page = await this.context.newPage();
  this.initPages();
});

After(async function (scenario) {
  // Attach a screenshot to the report on failure for easier debugging.
  if (this.page && scenario.result && scenario.result.status === Status.FAILED) {
    const png = await this.page.screenshot({ fullPage: true }).catch(() => null);
    if (png) this.attach(png, 'image/png');
  }
  if (this.context) await this.context.close();
});
