'use strict';
require('dotenv').config();

/**
 * Central runtime configuration. All values are overridable via .env
 * (see .env.example). Defaults target the Optifly demo schedule.
 */
const env = {
  baseUrl: process.env.BASE_URL || 'https://demo.optiflydev.com',
  username: process.env.OPTIFLY_USER || 'qatest',
  password: process.env.OPTIFLY_PASS || 'qaPass123!',

  // Flow board target: /schedules/<id>/<season>/flow?fromDate=<date>
  scheduleId: process.env.SCHEDULE_ID || '3576',
  season: process.env.SEASON || 'W25',
  fromDate: process.env.FROM_DATE || '2025-10-27',
  scheduleTitle: process.env.SCHEDULE_TITLE || 'Test Schedule',

  /**
   * TC-02 sector selector.
   * Confirmed against the live DOM: each flight leg is an
   * <app-flying-line-sector> whose inner <div class="sector"> carries a
   * stable data-sector-id and a ".time" node with the departure time.
   * Exposed as an env var so it can be adjusted without touching code if
   * the markup changes. TODO: revisit if Optifly migrates the board to
   * a <canvas> renderer (these CSS selectors would no longer apply).
   */
  sectorSelector: process.env.SECTOR_SELECTOR || 'app-flying-line-sector .sector[data-sector-id]',

  headless: (process.env.HEADLESS || 'true').toLowerCase() !== 'false',
  slowMo: parseInt(process.env.SLOWMO || '0', 10),
  defaultTimeout: parseInt(process.env.DEFAULT_TIMEOUT || '60000', 10),
};

module.exports = env;
