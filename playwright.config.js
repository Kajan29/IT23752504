// playwright.config.js
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',

  timeout: 60 * 1000,  // 60 seconds per test
  expect: {
    timeout: 10 * 1000  // 10 seconds for assertions
  },

  retries: 0,

  use: {
    headless: true,   
    viewport: { width: 1280, height: 720 },
    actionTimeout: 30 * 1000,  // 30 seconds for actions
    navigationTimeout: 20 * 1000,  // 20 seconds for navigation
  },


  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['./custom-reporter.js']
  ],
});
