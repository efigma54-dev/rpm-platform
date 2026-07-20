# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.ts >> Dashboard Functionality >> dashboard loads patient data
- Location: tests\e2e\app.spec.ts:172:3

# Error details

```
TimeoutError: page.waitForSelector: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('.patient-card') to be visible

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e3]:
    - img [ref=e4]
    - img [ref=e8]
    - img [ref=e12]
    - img [ref=e16]
    - img [ref=e20]
    - img [ref=e24]
    - img [ref=e28]
    - img [ref=e32]
    - img [ref=e36]
    - img [ref=e39]
    - generic [ref=e66]:
      - generic:
        - generic [ref=e67]:
          - img [ref=e69]
          - generic [ref=e73]:
            - paragraph [ref=e74]: Dr. Sarah Chen
            - paragraph [ref=e75]: Cardiologist
        - generic [ref=e77]:
          - img [ref=e79]
          - generic [ref=e83]:
            - paragraph [ref=e84]: Dr. Michael Ross
            - paragraph [ref=e85]: Neurologist
        - generic [ref=e87]:
          - img [ref=e89]
          - generic [ref=e93]:
            - paragraph [ref=e94]: Dr. Priya Patel
            - paragraph [ref=e95]: Pulmonologist
      - generic [ref=e97]:
        - generic [ref=e102]: Live monitoring
        - generic [ref=e103]:
          - generic [ref=e104]: 10,247
          - paragraph [ref=e105]: patients protected right now
          - generic [ref=e106]:
            - generic [ref=e107]: 99.9%
            - generic [ref=e108]: ·
            - generic [ref=e109]: 87%
            - generic [ref=e110]: ·
            - generic [ref=e111]: < 200ms
    - generic [ref=e112]:
      - link "Home" [ref=e113]:
        - /url: /
        - img [ref=e114]
        - text: Home
      - generic [ref=e116]:
        - img [ref=e120]
        - generic [ref=e122]:
          - paragraph [ref=e123]: MediPulse
          - paragraph [ref=e124]: Sign in to your account
      - generic [ref=e125]:
        - generic [ref=e126]:
          - paragraph [ref=e127]: Quick access
          - generic [ref=e128]:
            - button "Doctor" [ref=e129] [cursor=pointer]:
              - img [ref=e131]
              - generic [ref=e135]: Doctor
            - button "Nurse" [ref=e136] [cursor=pointer]:
              - img [ref=e138]
              - generic [ref=e140]: Nurse
            - button "Patient" [ref=e141] [cursor=pointer]:
              - img [ref=e143]
              - generic [ref=e146]: Patient
            - button "Admin" [ref=e147] [cursor=pointer]:
              - img [ref=e149]
              - generic [ref=e151]: Admin
        - generic [ref=e156]: or enter manually
        - generic [ref=e157]:
          - generic [ref=e158]:
            - textbox "Email" [ref=e159]
            - generic: Email
          - generic [ref=e160]:
            - textbox "Password" [ref=e161]
            - generic: Password
            - button [ref=e162] [cursor=pointer]:
              - img [ref=e163]
          - button "Sign In" [ref=e166] [cursor=pointer]:
            - img [ref=e167]
            - text: Sign In
        - generic [ref=e173]: Or continue with
        - generic [ref=e174]:
          - button "A Apple" [disabled] [ref=e175]:
            - generic [ref=e176]: A
            - text: Apple
          - button "G Google" [disabled] [ref=e177]:
            - generic [ref=e178]: G
            - text: Google
        - generic [ref=e179]:
          - generic [ref=e180]:
            - img [ref=e181]
            - generic [ref=e184]: 256-bit Encrypted
            - generic [ref=e185]: ·
          - generic [ref=e186]:
            - img [ref=e187]
            - generic [ref=e189]: HIPAA Compliant
            - generic [ref=e190]: ·
          - generic [ref=e191]:
            - img [ref=e192]
            - generic [ref=e195]: SOC 2 Certified
        - paragraph [ref=e196]: Don't have an account? Sign up
      - paragraph [ref=e197]:
        - text: "Demo: Use"
        - code [ref=e198]: doctor@medipulse.dev
        - text: /
        - code [ref=e199]: patient@medipulse.dev
        - text: with password
        - code [ref=e200]: demo1234
  - iframe [ref=e202]:
    
```

# Test source

```ts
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
  105 |     await page.goto('/signin');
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
> 173 |     await page.waitForSelector('.patient-card', { timeout: 15000 });
      |                ^ TimeoutError: page.waitForSelector: Timeout 15000ms exceeded.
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
  206 |     await expect(page.locator('.error-message')).toBeVisible();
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