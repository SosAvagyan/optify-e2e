'use strict';
const BasePage = require('./BasePage');
const env = require('../support/env');


class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.usernameInput = page.getByLabel('Username').or(page.locator('#text-field-0'));
    this.passwordInput = page.getByLabel('Password').or(page.locator('#text-field-1'));
    this.loginButton = page.getByRole('button', { name: /login/i });
  }

  async open() {
    await this.goto(`${env.baseUrl}/sign-in`);
    await this.usernameInput.first().waitFor({ state: 'visible' });
  }

  async login(username = env.username, password = env.password) {
    await this.open();
    await this.usernameInput.first().fill(username);
    await this.passwordInput.first().fill(password);
    await this.loginButton.click();
    // After a successful login the app redirects to the schedules area.
    await this.page.waitForURL(/\/schedules/, { timeout: env.defaultTimeout }).catch(() => {});
  }
}

module.exports = LoginPage;
