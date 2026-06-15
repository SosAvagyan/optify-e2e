'use strict';
const { Given, When } = require('@cucumber/cucumber');

Given('I am logged in to Optifly', async function () {
  await this.loginPage.login();
});

When('I open the Flow board for schedule {string} season {string}', async function (scheduleId, season) {
  await this.flowPage.open(scheduleId, season);
});
