'use strict';
const BasePage = require('./BasePage');
const env = require('../support/env');

class FlowPage extends BasePage {
  constructor(page) {
    super(page);
    this.sectors = page.locator(env.sectorSelector);
    this.changeModal = page.locator('app-dynamic-modal').filter({ hasText: /Change Sectors Time/i });
    // The <app-dynamic-modal> host is an inline 0x0 wrapper, so Playwright treats
    // it as "hidden". Detect visibility via the heading text (a real, sized node).
    this.changeModalHeading = page.getByText(/Change Sectors Time across full season/i);
    this.refreshButton = page.getByRole('button', { name: /refresh/i });
    this.selectedSectorId = null;
  }

  // --- Navigation -----------------------------------------------------------

  flowUrl(scheduleId = env.scheduleId, season = env.season, fromDate = env.fromDate) {
    return `${env.baseUrl}/schedules/${scheduleId}/${season}/flow?fromDate=${fromDate}`;
  }

  async open(scheduleId, season, fromDate) {
    await this.goto(this.flowUrl(scheduleId, season, fromDate));
    await this.sectors.first().waitFor({ state: 'visible', timeout: env.defaultTimeout });
    await this.dismissConcurrencyWarning();
    await this.page.waitForTimeout(2000);
  }

  async dismissConcurrencyWarning() {
    for (let i = 0; i < 3; i++) {
      const warn = this.page.getByText(/Please refresh to see the latest/i);
      if (await warn.isVisible().catch(() => false)) {
        await this.refreshButton.click().catch(() => {});
        await this.page.waitForTimeout(4000);
        await this.sectors.first().waitFor({ state: 'visible' }).catch(() => {});
      } else {
        return;
      }
    }
  }

  // --- TC-01 locators / queries --------------------------------------------

  scheduleTitle() {
    return this.page.getByText(env.scheduleTitle, { exact: false }).first();
  }

  flowTab() {
    return this.page.getByText('Flow', { exact: true }).first();
  }

  fleetGroup(name) {
    return this.page.locator('.group-row__label', { hasText: name }).first();
  }

  async isOnFlowUrl() {
    return /\/flow(\?|$)/.test(this.page.url());
  }

  async isFlowTabActive() {
    const onUrl = await this.isOnFlowUrl();
    const tabVisible = await this.flowTab().isVisible().catch(() => false);
    return onUrl && tabVisible;
  }

  async sectorCount() {
    return this.sectors.count();
  }

  
  async selectFirstSectorWithTime() {
    const id = await this.page.evaluate((selector) => {
      for (const el of document.querySelectorAll(selector)) {
        const hasTime = [...el.querySelectorAll('.time')].some((t) => t.textContent.trim());
        if (hasTime) return el.getAttribute('data-sector-id');
      }
      return null;
    }, env.sectorSelector);

    if (!id) {
      throw new Error(
        `No sector with a visible time matched "${env.sectorSelector}". ` +
          'Adjust SECTOR_SELECTOR in .env if the board markup changed.'
      );
    }

    this.selectedSectorId = id;
    const target = this.page.locator(`[data-sector-id="${id}"]`);
    this.selectedTarget = target;
    await target.scrollIntoViewIfNeeded().catch(() => {});
    await target.click();
    // Selection is reflected by a "selected" class on the sector div.
    await this.page.waitForFunction(
      (sid) => {
        const el = document.querySelector(`[data-sector-id="${sid}"]`);
        return el && el.className.includes('selected');
      },
      id,
      { timeout: 10000 }
    );
    return id;
  }

  async getSectorTime(id = this.selectedSectorId) {
    return this.page.evaluate((sid) => {
      const el = document.querySelector(`[data-sector-id="${sid}"]`);
      if (!el) return null;
      return [...el.querySelectorAll('.time')].map((t) => t.textContent.trim()).filter(Boolean)[0] || null;
    }, id);
  }

  
  async isSelected(id = this.selectedSectorId) {
    return this.page.evaluate((sid) => {
      const el = document.querySelector(`[data-sector-id="${sid}"]`);
      return !!(el && el.className.includes('selected'));
    }, id);
  }

  async nudge(direction) {
    const key = direction === 'right' ? 'ArrowRight' : 'ArrowLeft';
    const target = this.selectedTarget || this.page.locator(`[data-sector-id="${this.selectedSectorId}"]`);

    for (let attempt = 0; attempt < 4; attempt++) {
      // Already open from a previous attempt? Done.
      if (await this.changeModalHeading.isVisible().catch(() => false)) return;
      // A concurrency "please refresh" warning leaves the board stale and
      // swallows the key press - clear it, then re-select the sector.
      await this.dismissConcurrencyWarning();
      if (!(await this.isSelected().catch(() => false))) {
        await target.scrollIntoViewIfNeeded().catch(() => {});
        await target.click().catch(() => {});
        await this.page.waitForTimeout(300);
      }
      await this.page.keyboard.press(key);
      try {
        await this.changeModalHeading.waitFor({ state: 'visible', timeout: 4000 });
        return;
      } catch (_) {
        // fall through: dismiss warning / re-select and retry
      }
    }
    // Surface a clear failure if the modal still never appeared.
    await this.changeModalHeading.waitFor({ state: 'visible', timeout: 5000 });
  }

  async changeModalText() {
    await this.changeModalHeading.waitFor({ state: 'visible', timeout: 10000 });
    return (await this.changeModal.textContent()).replace(/\s+/g, ' ').trim();
  }

  async cancelChange() {
    const cancel = this.changeModal.getByRole('button', { name: /^cancel$/i });
    if (await cancel.isVisible().catch(() => false)) {
      await cancel.click();
    } else {
      await this.page.keyboard.press('Escape');
    }
    await this.changeModalHeading.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
  }

  
  async confirmChange() {
    const update = this.changeModal.getByRole('button', { name: /^update$/i });
    await update.click();
    await this.changeModalHeading.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
  }
}

module.exports = FlowPage;
