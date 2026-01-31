// playwright.config.js
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',

  timeout: 30 * 1000,  // 30 seconds per test
  expect: {
    timeout: 10 * 1000  // 10 seconds for assertions
  },

  retries: 0,

  use: {
    headless: true,   
    viewport: { width: 1280, height: 720 },
    actionTimeout: 15 * 1000,  // 15 seconds for actions
    navigationTimeout: 15 * 1000,  // 15 seconds for navigation
  },


  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['./custom-reporter.js']
  ],
});
