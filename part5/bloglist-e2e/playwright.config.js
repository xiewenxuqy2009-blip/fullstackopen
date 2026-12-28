const { defineConfig, devices } = require('@playwright/test')

module.exports = defineConfig({
  testDir: './tests',
  timeout: 10000,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  webServer: [
    {
      command: 'npm run start:test',
      cwd: '../../part4/bloglist',
      env: { PORT: '3004', TEST_MONGODB_URI: 'mongodb://127.0.0.1:27018/bloglist_test' },
      url: 'http://127.0.0.1:3004/api/blogs',
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev -- --mode e2e',
      cwd: '../bloglist-frontend',
      url: 'http://127.0.0.1:5174',
      reuseExistingServer: false,
    },
  ],
  use: {
    baseURL: 'http://127.0.0.1:5174',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
})
