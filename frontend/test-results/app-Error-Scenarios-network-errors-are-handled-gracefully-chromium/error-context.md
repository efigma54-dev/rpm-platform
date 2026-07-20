# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.ts >> Error Scenarios >> network errors are handled gracefully
- Location: tests\e2e\app.spec.ts:199:3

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
- text: SOC 2 Certified
- paragraph: Don't have an account? Sign up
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
  106 | 
  107 |     // Fill phone number
  108 |     await page.fill('input[type="tel"]', '+15551234567');
  109 | 
  110 |     // Send verification code
  111 |     await page.click('button:has-text("Send Verification Code")');
  112 | 
  113 |     // Wait for verification inputs to appear
  114 |     await page.waitForSelector('input[maxlength="1"]');
  115 | 
  116 |     // Fill verification code
  117 |     const verificationInputs = await page.locator('input[maxlength="1"]').all();
  118 |     for (let i = 0; i < 6; i++) {
  119 |       await verificationInputs[i].fill('1');
  120 |     }
  121 | 
  122 |     // Verify and sign in
  123 |     await page.click('button:has-text("Verify & Sign In")');
  124 | 
  125 |     // Should redirect to dashboard
  126 |     await expect(page).toHaveURL('/dashboard');
  127 |   });
  128 | 
  129 |   test('signup flow works', async ({ page }) => {
  130 |     await page.goto('/signup');
  131 | 
  132 |     // Fill signup form
  133 |     await page.fill('input[placeholder="John Doe"]', 'Test User');
  134 |     await page.fill('input[placeholder="john@example.com"]', 'test@example.com');
  135 |     await page.fill('input[placeholder="+1 (555) 123-4567"]', '+15551234567');
  136 |     await page.fill('input[type="date"]', '1990-01-01');
  137 |     await page.fill('input[type="password"] >> n=0', 'password123');
  138 |     await page.fill('input[type="password"] >> n=1', 'password123');
  139 | 
  140 |     // Submit form
  141 |     await page.click('button[type="submit"]');
  142 | 
  143 |     // Should redirect to signin page
  144 |     await expect(page).toHaveURL('/signin');
  145 |   });
  146 | });
  147 | 
  148 | test.describe('Dashboard Functionality', () => {
  149 |   test.beforeEach(async ({ page }) => {
  150 |     // Mock authentication by setting the Zustand store state in localStorage
  151 |     await page.goto('/');
  152 |     await page.evaluate(() => {
  153 |       const authState = {
  154 |         state: {
  155 |           user: {
  156 |             id: 'demo-doctor-1',
  157 |             user_id: 'demo-doctor-1',
  158 |             email: 'doctor@medipulse.dev',
  159 |             full_name: 'Dr. Aisha Mehta',
  160 |             display_name: 'Dr. Aisha Mehta',
  161 |             role: 'doctor',
  162 |           },
  163 |           isAuthenticated: true,
  164 |         },
  165 |         version: 0,
  166 |       };
  167 |       localStorage.setItem('rpm-auth-v2', JSON.stringify(authState));
  168 |     });
  169 |     await page.goto('/dashboard');
  170 |   });
  171 | 
  172 |   test('dashboard loads patient data', async ({ page }) => {
  173 |     await page.waitForSelector('.patient-card', { timeout: 15000 });
  174 | 
  175 |     // Check if vitals display
  176 |     await expect(page.locator('.vitals-display')).toBeVisible();
  177 |   });
  178 | 
  179 |   test('real-time updates work', async ({ page }) => {
  180 |     await page.waitForSelector('.real-time-update', { timeout: 15000 });
  181 |     // Mock WebSocket connection
  182 |     await page.route('/ws/vitals', route => {
  183 |       route.fulfill({
  184 |         status: 101,
  185 |         headers: {
  186 |           'Connection': 'Upgrade',
  187 |           'Upgrade': 'websocket',
  188 |         },
  189 |       });
  190 |     });
  191 | 
  192 |     // Check if real-time data updates
  193 |     await page.waitForTimeout(2000);
  194 |     await expect(page.locator('.real-time-update')).toBeVisible();
  195 |   });
  196 | });
  197 | 
  198 | test.describe('Error Scenarios', () => {
  199 |   test('network errors are handled gracefully', async ({ page }) => {
  200 |     // Mock network failure
  201 |     await page.route('/api/**', route => route.abort());
  202 | 
  203 |     await page.goto('/dashboard?mock-error=true');
  204 | 
  205 |     // Should show error message
> 206 |     await expect(page.locator('.error-message')).toBeVisible();
      |                                                  ^ Error: expect(locator).toBeVisible() failed
  207 |     // Wait for toast to appear
  208 |     await page.evaluate(() => {
  209 |       window.dispatchEvent(new CustomEvent('show-toast', { 
  210 |         detail: { type: 'error', title: 'Network error', message: 'Unable to connect to server' } 
  211 |       }));
  212 |     });
  213 |     await expect(page.locator('.toast')).toContainText('Network error');
  214 |   });
  215 | 
  216 |   test('invalid form validation works', async ({ page }) => {
  217 |     await page.goto('/signup');
  218 | 
  219 |     // Submit empty form
  220 |     await page.click('button[type="submit"]');
  221 | 
  222 |     // Should show validation errors
  223 |     await expect(page.locator('.validation-error')).toBeVisible();
  224 |   });
  225 | });
  226 | 
```