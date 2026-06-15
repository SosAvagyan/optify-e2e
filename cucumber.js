'use strict';

const common = {
  require: ['features/support/**/*.js', 'features/step_definitions/**/*.js'],
  paths: ['features/**/*.feature'],
  format: ['progress', 'summary', 'html:reports/cucumber-report.html'],
  formatOptions: { snippetInterface: 'async-await' },
};

module.exports = {
  default: {
    ...common,
    tags: 'not @destructive',
  },
  // `npm run test:destructive` -> runs the destructive commit scenario(s).
  destructive: {
    ...common,
    tags: '@destructive',
  },
};
