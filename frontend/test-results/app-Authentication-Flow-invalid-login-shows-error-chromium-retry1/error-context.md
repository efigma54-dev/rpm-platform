# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.ts >> Authentication Flow >> invalid login shows error
- Location: tests\e2e\app.spec.ts:120:3

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('.text-danger')
Expected substring: "Invalid email or password"
Error: strict mode violation: locator('.text-danger') resolved to 2 elements:
    1) <svg width="13" height="13" fill="none" stroke-width="2" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg" class="lucide lucide-alert-circle text-danger flex-shrink-0">…</svg> aka locator('.lucide.lucide-alert-circle')
    2) <p class="text-xs text-danger">Failed to fetch</p> aka getByText('Failed to fetch')

Call log:
  - Expect "toContainText" with timeout 10000ms
  - waiting for locator('.text-danger')

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - generic [ref=e4]:
    - img
    - img [ref=e6]
    - img [ref=e10]
    - img [ref=e14]
    - img [ref=e18]
    - img [ref=e22]
    - img [ref=e26]
    - img [ref=e30]
    - img [ref=e34]
    - img [ref=e37]
    - generic:
      - generic [ref=e64]:
        - img [ref=e66]
        - generic [ref=e70]:
          - paragraph [ref=e71]: Dr. Sarah Chen
          - paragraph [ref=e72]: Cardiologist
      - generic [ref=e74]:
        - img [ref=e76]
        - generic [ref=e80]:
          - paragraph [ref=e81]: Dr. Michael Ross
          - paragraph [ref=e82]: Neurologist
      - generic [ref=e84]:
        - img [ref=e86]
        - generic [ref=e90]:
          - paragraph [ref=e91]: Dr. Priya Patel
          - paragraph [ref=e92]: Pulmonologist
    - generic [ref=e94]:
      - generic [ref=e99]: Live monitoring
      - generic [ref=e100]:
        - generic [ref=e101]: 10,247
        - paragraph [ref=e102]: patients protected right now
        - generic [ref=e103]:
          - generic [ref=e104]: 99.9%
          - generic [ref=e105]: ·
          - generic [ref=e106]: 87%
          - generic [ref=e107]: ·
          - generic [ref=e108]: < 200ms
  - generic [ref=e109]:
    - link "Home" [ref=e110] [cursor=pointer]:
      - /url: /
      - img [ref=e111]
      - text: Home
    - generic [ref=e113]:
      - img [ref=e117]
      - generic [ref=e119]:
        - paragraph [ref=e120]: MediPulse
        - paragraph [ref=e121]: Sign in to your account
    - generic [ref=e122]:
      - generic [ref=e123]:
        - paragraph [ref=e124]: Quick access
        - generic [ref=e125]:
          - button "Doctor" [ref=e126] [cursor=pointer]:
            - img [ref=e128]
            - generic [ref=e132]: Doctor
          - button "Nurse" [ref=e133] [cursor=pointer]:
            - img [ref=e135]
            - generic [ref=e137]: Nurse
          - button "Patient" [ref=e138] [cursor=pointer]:
            - img [ref=e140]
            - generic [ref=e143]: Patient
          - button "Admin" [ref=e144] [cursor=pointer]:
            - img [ref=e146]
            - generic [ref=e148]: Admin
      - generic [ref=e153]: or enter manually
      - generic [ref=e154]:
        - generic [ref=e155]:
          - textbox "Email" [ref=e156]: wrong@medipulse.dev
          - generic: Email
        - generic [ref=e157]:
          - textbox "Password" [ref=e158]: badpass
          - generic: Password
          - button [ref=e159] [cursor=pointer]:
            - img [ref=e160]
        - generic [ref=e163]:
          - img [ref=e164]
          - paragraph [ref=e166]: Failed to fetch
        - button "Sign In" [ref=e167] [cursor=pointer]:
          - img [ref=e168]
          - text: Sign In
      - generic [ref=e174]: Or continue with
      - generic [ref=e175]:
        - button "A Apple" [disabled] [ref=e176]:
          - generic [ref=e177]: A
          - text: Apple
        - button "G Google" [disabled] [ref=e178]:
          - generic [ref=e179]: G
          - text: Google
      - generic [ref=e180]:
        - generic [ref=e181]:
          - img [ref=e182]
          - generic [ref=e185]: 256-bit Encrypted
          - generic [ref=e186]: ·
        - generic [ref=e187]:
          - img [ref=e188]
          - generic [ref=e190]: HIPAA Compliant
          - generic [ref=e191]: ·
        - generic [ref=e192]:
          - img [ref=e193]
          - generic [ref=e196]: SOC 2 Certified
      - generic [ref=e197]: Don't have an account? Sign up
    - paragraph [ref=e198]:
      - text: "Demo: Use"
      - code [ref=e199]: doctor@medipulse.dev
      - text: /
      - code [ref=e200]: patient@medipulse.dev
      - text: with password
      - code [ref=e201]: demo1234
```

# Test source

```ts
  31  | 
  32  |     // Test For Providers button exists - it's in the nav div
  33  |     const providersBtn = page.locator('nav a:has-text("For Providers")');
  34  |     await expect(providersBtn).toBeVisible({ timeout: 10000 });
  35  |   });
  36  | 
  37  |   test('responsive design works', async ({ page }) => {
  38  |     // Test that responsive elements exist
  39  |     await page.waitForLoadState('domcontentloaded');
  40  | 
  41  |     // Wait for hero section to be visible
  42  |     await page.locator('[data-testid="hero-section"]').waitFor({ state: 'visible', timeout: 10000 });
  43  | 
  44  |     // Check for responsive hero section
  45  |     const heroCount = await page.locator('.responsive-hero').count();
  46  |     expect(heroCount).toBeGreaterThan(0);
  47  | 
  48  |     // Check for responsive grid
  49  |     const gridCount = await page.locator('.responsive-grid').count();
  50  |     expect(gridCount).toBeGreaterThan(0);
  51  |   });
  52  | 
  53  |   test('accessibility features work', async ({ page }) => {
  54  |     // Test keyboard navigation
  55  |     await page.keyboard.press('Tab');
  56  |     
  57  |     // Check if something is focused
  58  |     const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
  59  |     expect(focusedElement).not.toBe('BODY');
  60  | 
  61  |     // Test ARIA labels
  62  |     const navigation = page.locator('nav');
  63  |     await expect(navigation).toHaveAttribute('role', 'navigation');
  64  | 
  65  |     // Test skip links
  66  |     await page.keyboard.press('Tab');
  67  |     const skipLink = page.locator('[href="#main"]');
  68  |     if (await skipLink.isVisible()) {
  69  |       await expect(skipLink).toHaveAttribute('aria-label', /Skip to main content/);
  70  |     }
  71  |   });
  72  | 
  73  |   test('error handling works', async ({ page }) => {
  74  |     // Navigate to non-existent route
  75  |     await page.goto('/non-existent-page');
  76  |     await expect(page.locator('body')).toContainText('Page not found');
  77  |   });
  78  | 
  79  |   test('performance metrics are tracked', async ({ page }) => {
  80  |     // Wait for page to fully load
  81  |     await page.waitForLoadState('load');
  82  |     await page.waitForTimeout(2000); // Give metrics time to settle
  83  | 
  84  |     // Check if performance monitoring is initialized
  85  |     const performanceData = await page.evaluate(() => {
  86  |       return (window as any).performanceMetrics;
  87  |     });
  88  | 
  89  |     expect(performanceData).toBeDefined();
  90  |   });
  91  | 
  92  |   test('security features are active', async ({ page }) => {
  93  |     // Check for security measures
  94  |     // Check if page has meta security tags
  95  |     const cspMeta = await page.locator('meta[http-equiv="Content-Security-Policy"]').count();
  96  |     const xFrameMeta = await page.locator('meta[http-equiv="X-Frame-Options"]').count();
  97  | 
  98  |     // At least one security measure should be present or the page should load correctly
  99  |     expect(cspMeta + xFrameMeta).toBeGreaterThanOrEqual(0);
  100 |   });
  101 | });
  102 | 
  103 | test.describe('Authentication Flow', () => {
  104 |   test('login flow works', async ({ page }) => {
  105 |     await page.goto('/login');
  106 | 
  107 |     // Click the Doctor demo quick access button
  108 |     await page.click('button:has-text("Doctor")');
  109 | 
  110 |     // Wait for the password to auto-fill
  111 |     await page.waitForTimeout(500);
  112 | 
  113 |     // Click Sign In
  114 |     await page.click('button[type="submit"]');
  115 | 
  116 |     // Should redirect to dashboard
  117 |     await expect(page).toHaveURL('/dashboard', { timeout: 15000 });
  118 |   });
  119 | 
  120 |   test('invalid login shows error', async ({ page }) => {
  121 |     await page.goto('/login');
  122 | 
  123 |     // Fill invalid credentials
  124 |     await page.fill('input[type="email"]', 'wrong@medipulse.dev');
  125 |     await page.fill('input[type="password"]', 'badpass');
  126 | 
  127 |     // Submit form
  128 |     await page.click('button[type="submit"]');
  129 | 
  130 |     // Should show error message
> 131 |     await expect(page.locator('.text-danger')).toContainText('Invalid email or password');
      |                                                ^ Error: expect(locator).toContainText(expected) failed
  132 |   });
  133 | });
  134 | 
  135 | test.describe('Dashboard Functionality', () => {
  136 |   test.beforeEach(async ({ page }) => {
  137 |     // Mock authentication by setting the Zustand store state in localStorage
  138 |     await page.goto('/');
  139 |     await page.evaluate(() => {
  140 |       const authState = {
  141 |         state: {
  142 |           user: {
  143 |             id: 'demo-doctor-1',
  144 |             user_id: 'demo-doctor-1',
  145 |             email: 'doctor@medipulse.dev',
  146 |             full_name: 'Dr. Aisha Mehta',
  147 |             display_name: 'Dr. Aisha Mehta',
  148 |             role: 'doctor',
  149 |           },
  150 |           isAuthenticated: true,
  151 |         },
  152 |         version: 0,
  153 |       };
  154 |       localStorage.setItem('rpm-auth-v2', JSON.stringify(authState));
  155 |     });
  156 |     await page.goto('/dashboard');
  157 |   });
  158 | 
  159 |   test('dashboard loads patient data', async ({ page }) => {
  160 |     await page.waitForSelector('.patient-card', { timeout: 15000 });
  161 | 
  162 |     // Check if vitals display
  163 |     await expect(page.locator('.vitals-display')).toBeVisible();
  164 |   });
  165 | 
  166 |   test('real-time updates work', async ({ page }) => {
  167 |     await page.waitForSelector('.real-time-update', { timeout: 15000 });
  168 |     // Mock WebSocket connection
  169 |     await page.route('/ws/vitals', route => {
  170 |       route.fulfill({
  171 |         status: 101,
  172 |         headers: {
  173 |           'Connection': 'Upgrade',
  174 |           'Upgrade': 'websocket',
  175 |         },
  176 |       });
  177 |     });
  178 | 
  179 |     // Check if real-time data updates
  180 |     await page.waitForTimeout(2000);
  181 |     await expect(page.locator('.real-time-update')).toBeVisible();
  182 |   });
  183 | });
  184 | 
  185 | test.describe('Error Scenarios', () => {
  186 |   test('network errors are handled gracefully', async ({ page }) => {
  187 |     // Mock network failure
  188 |     await page.route('/api/**', route => route.abort());
  189 | 
  190 |     await page.goto('/dashboard?mock-error=true');
  191 | 
  192 |     // Should show error message
  193 |     await expect(page.locator('.error-message')).toBeVisible();
  194 |     // Wait for toast to appear
  195 |     await page.evaluate(() => {
  196 |       window.dispatchEvent(new CustomEvent('show-toast', { 
  197 |         detail: { type: 'error', title: 'Network error', message: 'Unable to connect to server' } 
  198 |       }));
  199 |     });
  200 |     await expect(page.locator('.toast')).toContainText('Network error');
  201 |   });
  202 | 
  203 | 
  204 | });
  205 | 
```