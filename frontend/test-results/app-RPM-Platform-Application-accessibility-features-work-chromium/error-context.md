# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.ts >> RPM Platform Application >> accessibility features work
- Location: tests\e2e\app.spec.ts:53:3

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  locator('nav')
Expected: "navigation"
Received: ""
Timeout:  10000ms

Call log:
  - Expect "toHaveAttribute" with timeout 10000ms
  - waiting for locator('nav')
    22 × locator resolved to <nav>…</nav>
       - unexpected value "null"

```

```yaml
- navigation:
  - img
  - text: MediPulse
  - link "Specialties":
    - /url: "#specialties"
  - link "For Patients":
    - /url: "#how-it-works"
  - link "For Providers":
    - /url: "#features"
  - link "About Us":
    - /url: "#testimonials"
  - 'link "Emergency: +91 98765 43210"':
    - /url: tel:+919876543210
  - button "Sign in"
  - button "Book Appointment"
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | test.describe('RPM Platform Application', () => {
  4   |   test.beforeEach(async ({ page }) => {
  5   |     await page.goto('/');
  6   |     // Wait for a key element to ensure page is ready
  7   |     await page.waitForSelector('nav', { timeout: 15000 });
  8   |   });
  9   | 
  10  |   test('homepage loads correctly', async ({ page }) => {
  11  |     // Wait for page to load
  12  |     await page.waitForLoadState('domcontentloaded');
  13  | 
  14  |     // Check if page has loaded content
  15  |     await expect(page.locator('body')).toBeVisible();
  16  | 
  17  |     // Check for h1 element exists
  18  |     const h1Element = page.locator('h1');
  19  |     await expect(h1Element).toBeVisible({ timeout: 10000 });
  20  | 
  21  |     // Check if h1 has any content
  22  |     const h1Text = await h1Element.textContent();
  23  |     expect(h1Text).toBeTruthy();
  24  |   });
  25  | 
  26  |   test('navigation buttons work', async ({ page }) => {
  27  |     // Test Book Appointment button exists
  28  |     await page.waitForLoadState('domcontentloaded');
  29  |     const bookBtn = page.locator('nav button:has-text("Book Appointment")');
  30  |     await expect(bookBtn).toBeVisible({ timeout: 10000 });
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
> 63  |     await expect(navigation).toHaveAttribute('role', 'navigation');
      |                              ^ Error: expect(locator).toHaveAttribute(expected) failed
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
  131 |     await expect(page.locator('.text-danger')).toContainText('Invalid email or password');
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
```