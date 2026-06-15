'use strict';
const { setWorldConstructor, World } = require('@cucumber/cucumber');
const LoginPage = require('../pages/LoginPage');
const FlowPage = require('../pages/FlowPage');

/**
 * Custom Cucumber World. Holds the Playwright browser context/page for the
 * scenario plus the page objects and a small scratch `state` bag used to
 * pass values between steps (e.g. a remembered sector time).
 */
class OptiflyWorld extends World {
  constructor(options) {
    super(options);
    this.context = null;
    this.page = null;
    this.loginPage = null;
    this.flowPage = null;
    this.state = {};
  }

  /** Instantiate page objects once a page exists (called from the Before hook). */
  initPages() {
    this.loginPage = new LoginPage(this.page);
    this.flowPage = new FlowPage(this.page);
  }
}

setWorldConstructor(OptiflyWorld);
