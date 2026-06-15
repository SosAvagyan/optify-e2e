'use strict';
const { Then } = require('@cucumber/cucumber');
const assert = require('node:assert/strict');

Then('the Flow board URL should be loaded', async function () {
  assert.ok(await this.flowPage.isOnFlowUrl(), `Expected to be on a /flow URL but was: ${this.flowPage.url()}`);
});

Then('the schedule title should be {string}', async function (title) {
  await this.flowPage.scheduleTitle().waitFor({ state: 'visible', timeout: 15000 });
  const text = (await this.flowPage.scheduleTitle().textContent()).trim();
  assert.ok(text.includes(title), `Expected schedule title to contain "${title}" but got "${text}"`);
});

Then('the {string} tab should be active', async function (tab) {
  assert.ok(await this.flowPage.isFlowTabActive(), `Expected the "${tab}" tab to be active`);
});

Then('I should see the fleet group {string}', async function (group) {
  await this.flowPage.fleetGroup(group).waitFor({ state: 'visible', timeout: 15000 });
});

Then('at least one sector should be rendered on the timeline', async function () {
  const count = await this.flowPage.sectorCount();
  assert.ok(count > 0, `Expected at least one sector to be rendered, found ${count}`);
});
