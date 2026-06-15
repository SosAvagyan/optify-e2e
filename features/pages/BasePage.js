'use strict';

class BasePage {
  constructor(page) {
    this.page = page;
  }

  async goto(url) {
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  url() {
    return this.page.url();
  }
}

module.exports = BasePage;
