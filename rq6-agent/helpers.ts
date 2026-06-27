import { Page } from '@playwright/test';

/**
 * The default admin user seeded by the fakerest data generator.
 * The auth provider only checks if the email exists in the `sales` table
 * (no password validation), so any password works for the real login flow.
 * For test bypasses we inject the user object directly into localStorage
 * before the page boots so the `checkAuth` guard passes immediately.
 */
export const DEFAULT_USER = {
    id: 0,
    first_name: 'Jane',
    last_name: 'Doe',
    email: 'janedoe@atomic.dev',
    password: 'demo',
    administrator: true,
};

/**
 * Wait for the MSW service worker to register and the React app to mount.
 * The HTML page shows a CSS `.loader-container` while MSW initializes.
 * When worker.start() resolves, React renders and removes the loader element.
 *
 * NOTE: We use waitForSelector(..., { state: 'detached' }) rather than
 * waitForFunction because the latter's second positional parameter is the
 * function *arg* (not options), causing actionTimeout to apply instead of our
 * explicit 30 s.  waitForSelector has an unambiguous `options` object.
 */
export async function waitForAppReady(page: Page): Promise<void> {
    // Wait until the CSS spinner element is removed from the DOM.
    await page.waitForSelector('.loader-container', {
        state: 'detached',
        timeout: 30_000,
    });
}

/**
 * Inject auth credentials into localStorage via an init script so every
 * navigation in this page context starts authenticated.
 * Must be called BEFORE the first `page.goto()` call.
 */
export async function setupAuth(page: Page): Promise<void> {
    await page.addInitScript(user => {
        localStorage.setItem('user', JSON.stringify(user));
    }, DEFAULT_USER);
}

/**
 * Navigate to `path` and wait until the main React-Admin layout is visible.
 *
 * KEY DESIGN: We do NOT call setupAuth() here.  authProvider.ts has a
 * module-level localStorage.setItem that auto-authenticates the default user
 * on every fresh page load.  Using addInitScript() (via setupAuth) interferes
 * with the MSW service-worker registration, causing worker.start() to hang
 * indefinitely and leaving .loader-container visible.
 *
 * Two-step navigation strategy:
 *  1. Always navigate to '/' first so the MSW service worker registers
 *     reliably.  Direct navigation to deep routes can stall the SW.
 *  2. Navigate to the actual target path after MSW is confirmed active.
 *     The worker is already installed so the second navigation is fast.
 */
export async function gotoAuthenticated(
    page: Page,
    path: string = '/'
): Promise<void> {
    // Step 1: navigate to root so MSW initialises (auto-auth triggers too).
    await page.goto('/');
    await waitForAppReady(page);
    await page.waitForSelector('nav', { state: 'visible', timeout: 20_000 });

    // Step 2: navigate to the actual target path if it differs from root.
    if (path !== '/') {
        await page.goto(path);
        // The service worker is already active, so the loader disappears fast.
        // Wait for the nav bar to confirm the layout rendered.
        await page.waitForSelector('nav', {
            state: 'visible',
            timeout: 20_000,
        });
    }
}

/**
 * Navigate to the login page by first loading the app (which auto-authenticates
 * via module-level localStorage.setItem in authProvider.ts), then performing
 * a full logout through the UI.  After logout, the JS module is already cached
 * so the module-level setItem does NOT re-run, and the login form is visible.
 */
export async function gotoLogin(page: Page): Promise<void> {
    // Load the app – module-level code in authProvider.ts auto-authenticates
    await page.goto('/');
    await waitForAppReady(page);
    await page.waitForSelector('nav', { state: 'visible', timeout: 20_000 });
    // Ensure user identity has loaded (UserMenu button shows "Profile" aria-label)
    await page.waitForLoadState('networkidle');

    // react-admin UserMenu button has aria-label = "Profile"
    // (translated from ra.auth.user_menu via ra-language-english)
    await page.getByRole('button', { name: 'Profile' }).click();

    // Click the react-admin Logout menu item
    await page.getByRole('menuitem', { name: /logout/i }).click();

    // After logout, react-admin navigates to the login page.  Rather than relying
    // on URL matching (which varies between SPA navigations vs full reloads), we
    // wait directly for the email input that is the definitive proof we're on the
    // login form.
    await page.locator('input[name="email"]').waitFor({
        state: 'visible',
        timeout: 20_000,
    });
}

/**
 * Navigate to the sign-up page and wait for the React app to render.
 * NOTE: With the fakerest backend the system is always "initialized" (has users),
 * so SignupPage immediately redirects to /login.  Use this only to test that
 * redirect behaviour – the actual signup form is unreachable.
 */
export async function gotoSignup(page: Page): Promise<void> {
    await page.goto('/sign-up');
    await waitForAppReady(page);
}
