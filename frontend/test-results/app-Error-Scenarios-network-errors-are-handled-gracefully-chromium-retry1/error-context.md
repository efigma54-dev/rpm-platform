# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.ts >> Error Scenarios >> network errors are handled gracefully
- Location: tests\e2e\app.spec.ts:186:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('.error-message')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for locator('.error-message')

```

```yaml
- img
- img
- img
- img
- img
- img
- img
- img
- img
- img
- img
- paragraph: Dr. Sarah Chen
- paragraph: Cardiologist
- img
- paragraph: Dr. Michael Ross
- paragraph: Neurologist
- img
- paragraph: Dr. Priya Patel
- paragraph: Pulmonologist
- text: Live monitoring 10,247
- paragraph: patients protected right now
- text: 99.9% · 87% · < 200ms
- link "Home":
  - /url: /
  - img
  - text: Home
- img
- paragraph: MediPulse
- paragraph: Sign in to your account
- paragraph: Quick access
- button "Doctor":
  - img
  - text: Doctor
- button "Nurse":
  - img
  - text: Nurse
- button "Patient":
  - img
  - text: Patient
- button "Admin":
  - img
  - text: Admin
- text: or enter manually
- textbox "Email"
- text: Email
- textbox "Password"
- text: Password
- button:
  - img
- button "Sign In":
  - img
  - text: Sign In
- text: Or continue with
- button "A Apple" [disabled]
- button "G Google" [disabled]
- img
- text: 256-bit Encrypted ·
- img
- text: HIPAA Compliant ·
- img
- text: SOC 2 Certified Don't have an account? Sign up
- paragraph:
  - text: "Demo: Use"
  - code: doctor@medipulse.dev
  - text: /
  - code: patient@medipulse.dev
  - text: with password
  - code: demo1234
```

# Test source

```ts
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
> 193 |     await expect(page.locator('.error-message')).toBeVisible();
      |                                                  ^ Error: expect(locator).toBeVisible() failed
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