# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: contacts.spec.ts >> Contact create >> create contact page renders Personal info section
- Location: rq6-agent/contacts.spec.ts:89:9

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.waitForSelector: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('.loader-container') to be detached
    63 × locator resolved to visible <div class="loader-container">…</div>

```

# Page snapshot

```yaml
- generic [ref=e2]: Loading...
```

# Test source

```ts
  1   | import { Page } from '@playwright/test';
  2   | 
  3   | /**
  4   |  * The default admin user seeded by the fakerest data generator.
  5   |  * The auth provider only checks if the email exists in the `sales` table
  6   |  * (no password validation), so any password works for the real login flow.
  7   |  * For test bypasses we inject the user object directly into localStorage
  8   |  * before the page boots so the `checkAuth` guard passes immediately.
  9   |  */
  10  | export const DEFAULT_USER = {
  11  |     id: 0,
  12  |     first_name: 'Jane',
  13  |     last_name: 'Doe',
  14  |     email: 'janedoe@atomic.dev',
  15  |     password: 'demo',
  16  |     administrator: true,
  17  | };
  18  | 
  19  | /**
  20  |  * Wait for the MSW service worker to register and the React app to mount.
  21  |  * The HTML page shows a CSS `.loader-container` while MSW initializes.
  22  |  * When worker.start() resolves, React renders and removes the loader element.
  23  |  *
  24  |  * NOTE: We use waitForSelector(..., { state: 'detached' }) rather than
  25  |  * waitForFunction because the latter's second positional parameter is the
  26  |  * function *arg* (not options), causing actionTimeout to apply instead of our
  27  |  * explicit 30 s.  waitForSelector has an unambiguous `options` object.
  28  |  */
  29  | export async function waitForAppReady(page: Page): Promise<void> {
  30  |     // Wait until the CSS spinner element is removed from the DOM.
> 31  |     await page.waitForSelector('.loader-container', {
      |                ^ Error: page.waitForSelector: Test timeout of 30000ms exceeded.
  32  |         state: 'detached',
  33  |         timeout: 30_000,
  34  |     });
  35  | }
  36  | 
  37  | /**
  38  |  * Inject auth credentials into localStorage via an init script so every
  39  |  * navigation in this page context starts authenticated.
  40  |  * Must be called BEFORE the first `page.goto()` call.
  41  |  */
  42  | export async function setupAuth(page: Page): Promise<void> {
  43  |     await page.addInitScript(user => {
  44  |         localStorage.setItem('user', JSON.stringify(user));
  45  |     }, DEFAULT_USER);
  46  | }
  47  | 
  48  | /**
  49  |  * Navigate to `path` and wait until the main React-Admin layout is visible.
  50  |  *
  51  |  * KEY DESIGN: We do NOT call setupAuth() here.  authProvider.ts has a
  52  |  * module-level localStorage.setItem that auto-authenticates the default user
  53  |  * on every fresh page load.  Using addInitScript() (via setupAuth) interferes
  54  |  * with the MSW service-worker registration, causing worker.start() to hang
  55  |  * indefinitely and leaving .loader-container visible.
  56  |  *
  57  |  * Two-step navigation strategy:
  58  |  *  1. Always navigate to '/' first so the MSW service worker registers
  59  |  *     reliably.  Direct navigation to deep routes can stall the SW.
  60  |  *  2. Navigate to the actual target path after MSW is confirmed active.
  61  |  *     The worker is already installed so the second navigation is fast.
  62  |  */
  63  | export async function gotoAuthenticated(
  64  |     page: Page,
  65  |     path: string = '/'
  66  | ): Promise<void> {
  67  |     // Step 1: navigate to root so MSW initialises (auto-auth triggers too).
  68  |     await page.goto('/');
  69  |     await waitForAppReady(page);
  70  |     await page.waitForSelector('nav', { state: 'visible', timeout: 20_000 });
  71  | 
  72  |     // Step 2: navigate to the actual target path if it differs from root.
  73  |     if (path !== '/') {
  74  |         await page.goto(path);
  75  |         // The service worker is already active, so the loader disappears fast.
  76  |         // Wait for the nav bar to confirm the layout rendered.
  77  |         await page.waitForSelector('nav', { state: 'visible', timeout: 20_000 });
  78  |     }
  79  | }
  80  | 
  81  | /**
  82  |  * Navigate to the login page by first loading the app (which auto-authenticates
  83  |  * via module-level localStorage.setItem in authProvider.ts), then performing
  84  |  * a full logout through the UI.  After logout, the JS module is already cached
  85  |  * so the module-level setItem does NOT re-run, and the login form is visible.
  86  |  */
  87  | export async function gotoLogin(page: Page): Promise<void> {
  88  |     // Load the app – module-level code in authProvider.ts auto-authenticates
  89  |     await page.goto('/');
  90  |     await waitForAppReady(page);
  91  |     await page.waitForSelector('nav', { state: 'visible', timeout: 20_000 });
  92  |     // Ensure user identity has loaded (UserMenu button shows "Profile" aria-label)
  93  |     await page.waitForLoadState('networkidle');
  94  | 
  95  |     // react-admin UserMenu button has aria-label = "Profile"
  96  |     // (translated from ra.auth.user_menu via ra-language-english)
  97  |     await page.getByRole('button', { name: 'Profile' }).click();
  98  | 
  99  |     // Click the react-admin Logout menu item
  100 |     await page.getByRole('menuitem', { name: /logout/i }).click();
  101 | 
  102 |     // After logout, react-admin navigates to the login page.  Rather than relying
  103 |     // on URL matching (which varies between SPA navigations vs full reloads), we
  104 |     // wait directly for the email input that is the definitive proof we're on the
  105 |     // login form.
  106 |     await page.locator('input[name="email"]').waitFor({
  107 |         state: 'visible',
  108 |         timeout: 20_000,
  109 |     });
  110 | }
  111 | 
  112 | /**
  113 |  * Navigate to the sign-up page and wait for the React app to render.
  114 |  * NOTE: With the fakerest backend the system is always "initialized" (has users),
  115 |  * so SignupPage immediately redirects to /login.  Use this only to test that
  116 |  * redirect behaviour – the actual signup form is unreachable.
  117 |  */
  118 | export async function gotoSignup(page: Page): Promise<void> {
  119 |     await page.goto('/sign-up');
  120 |     await waitForAppReady(page);
  121 | }
  122 | 
```