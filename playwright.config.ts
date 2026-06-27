import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './rq6-agent',
    timeout: 30_000,
    expect: {
        timeout: 15_000,
    },
    fullyParallel: false,
    forbidOnly: !!process.env.CI,
    retries: 0,
    workers: 1,
    reporter: 'list',
    use: {
        baseURL: 'http://localhost:3016',
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        actionTimeout: 15_000,
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
});
