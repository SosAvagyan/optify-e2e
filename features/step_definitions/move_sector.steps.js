'use strict';
const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('node:assert/strict');

function addMinutes(hhmm, minutes) {
  const h = parseInt(hhmm.slice(0, 2), 10);
  const m = parseInt(hhmm.slice(2), 10);
  let total = (h * 60 + m + minutes + 1440) % 1440;
  const nh = String(Math.floor(total / 60)).padStart(2, '0');
  const nm = String(total % 60).padStart(2, '0');
  return `${nh}${nm}`;
}

Given('I select the first sector that shows a time', async function () {
  await this.flowPage.selectFirstSectorWithTime();
});

Given("I note the selected sector's time", async function () {
  this.state.timeBefore = await this.flowPage.getSectorTime();
  assert.ok(this.state.timeBefore, 'Could not read the selected sector time');
});

When('I nudge the selected sector to the right', async function () {
  await this.flowPage.nudge('right');
});

When('I nudge the selected sector to the left', async function () {
  await this.flowPage.nudge('left');
});

Then('a change confirmation should say the time will be increased by 5 minutes', async function () {
  const text = await this.flowPage.changeModalText();
  assert.match(text, /will be increased by 5 minutes/i, `Modal text was: "${text}"`);
});

Then('a change confirmation should say the time will be decreased by 5 minutes', async function () {
  const text = await this.flowPage.changeModalText();
  assert.match(text, /will be decreased by 5 minutes/i, `Modal text was: "${text}"`);
});

Then('I cancel the change', async function () {
  await this.flowPage.cancelChange();
});

Then("the selected sector's time should be unchanged", async function () {
  const after = await this.flowPage.getSectorTime();
  assert.equal(after, this.state.timeBefore, `Time changed from ${this.state.timeBefore} to ${after} after cancel`);
});

Then('I confirm the change', async function () {
  await this.flowPage.confirmChange();
});

Then('the selected sector departure time should be 5 minutes later', async function () {
  const after = await this.flowPage.getSectorTime();
  const expected = addMinutes(this.state.timeBefore, 5);
  assert.equal(after, expected, `Expected ${expected} (was ${this.state.timeBefore}), got ${after}`);
});

Then('the selected sector departure time should be 5 minutes earlier', async function () {
  const after = await this.flowPage.getSectorTime();
  const expected = addMinutes(this.state.timeBefore, -5);
  assert.equal(after, expected, `Expected ${expected} (was ${this.state.timeBefore}), got ${after}`);
});
