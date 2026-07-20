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
- generic [ref=e3]:
  - complementary [ref=e4]:
    - generic [ref=e5]:
      - img [ref=e7]
      - generic [ref=e11]:
        - paragraph [ref=e12]: MediPulse
        - paragraph [ref=e13]: doctor
    - navigation [ref=e14]:
      - link "Dashboard" [ref=e15] [cursor=pointer]:
        - /url: /dashboard
        - img [ref=e16]
        - generic [ref=e21]: Dashboard
      - link "Patients" [ref=e22] [cursor=pointer]:
        - /url: /patients
        - img [ref=e23]
        - generic [ref=e28]: Patients
      - link "Alerts" [ref=e29] [cursor=pointer]:
        - /url: /alerts
        - img [ref=e30]
        - generic [ref=e33]: Alerts
      - link "Reports" [ref=e34] [cursor=pointer]:
        - /url: /reports
        - img [ref=e35]
        - generic [ref=e36]: Reports
    - generic [ref=e38]:
      - generic [ref=e40]: DA
      - generic [ref=e41]:
        - paragraph [ref=e42]: Dr. Aisha Mehta
        - paragraph [ref=e43]: doctor
      - button [ref=e44] [cursor=pointer]:
        - img [ref=e45]
    - button [ref=e48] [cursor=pointer]:
      - img [ref=e49]
  - generic [ref=e51]:
    - banner [ref=e52]:
      - generic [ref=e53]:
        - generic [ref=e54]: MediPulse
        - generic [ref=e55]: /
        - generic [ref=e56]: Dashboard
      - generic [ref=e57]:
        - button "Search… ⌘K" [ref=e58] [cursor=pointer]:
          - img [ref=e59]
          - generic [ref=e62]: Search…
          - generic [ref=e63]: ⌘K
        - generic [ref=e68]: Live
        - button [ref=e69] [cursor=pointer]:
          - img [ref=e70]
    - main [ref=e73]:
      - generic [ref=e74]:
        - generic [ref=e76]: Medical League Elite Terminal
        - generic [ref=e78]:
          - generic [ref=e79]:
            - heading "Good morning, Dr. 👋" [level=1] [ref=e80]
            - paragraph [ref=e81]:
              - text: Friday, 26 June ·
              - generic [ref=e82]: 0 patients active
          - generic [ref=e83]:
            - generic [ref=e88]: All systems live
            - button [ref=e89] [cursor=pointer]:
              - img [ref=e90]
        - generic [ref=e95]:
          - generic [ref=e96]:
            - generic [ref=e97]:
              - img [ref=e99]
              - generic [ref=e104]:
                - img [ref=e105]
                - text: "+142"
            - generic [ref=e108]:
              - paragraph [ref=e109]: 10,247
              - paragraph [ref=e110]: Patients Monitored
            - paragraph [ref=e111]: Across 3 hospital networks
          - generic [ref=e112]:
            - img [ref=e115]
            - generic [ref=e117]:
              - paragraph [ref=e118]: 99.9%
              - paragraph [ref=e119]: System Uptime
            - paragraph [ref=e120]: "Last incident: 47 days ago"
          - generic [ref=e121]:
            - img [ref=e124]
            - generic [ref=e126]:
              - paragraph [ref=e127]: "0"
              - paragraph [ref=e128]: Active Alerts
            - paragraph [ref=e129]: 0 critical · 0 warning
          - generic [ref=e130]:
            - generic [ref=e131]:
              - img [ref=e133]
              - generic [ref=e136]:
                - img [ref=e137]
                - text: +5%
            - generic [ref=e140]:
              - paragraph [ref=e141]: 87%
              - paragraph [ref=e142]: AI Detection Rate
            - paragraph [ref=e143]: 6h earlier than baseline
        - generic [ref=e144]:
          - generic [ref=e146]:
            - generic [ref=e147]:
              - generic [ref=e148]:
                - paragraph [ref=e149]: Patients
                - generic [ref=e150]: "0"
              - button [ref=e151] [cursor=pointer]:
                - img [ref=e152]
            - generic [ref=e161]:
              - generic [ref=e162]:
                - paragraph [ref=e163]: "0"
                - paragraph [ref=e164]: Stable
              - generic [ref=e165]:
                - paragraph [ref=e166]: "0"
                - paragraph [ref=e167]: Warning
              - generic [ref=e168]:
                - paragraph [ref=e169]: "0"
                - paragraph [ref=e170]: Critical
          - generic [ref=e172]:
            - button "Live Vitals" [ref=e173] [cursor=pointer]
            - button "24h Trend" [ref=e174] [cursor=pointer]
          - generic [ref=e175]:
            - generic [ref=e176]:
              - generic [ref=e177]:
                - paragraph [ref=e179]: Active Alerts
                - button [ref=e180] [cursor=pointer]:
                  - img [ref=e181]
              - generic [ref=e186]:
                - img [ref=e188]
                - paragraph [ref=e191]: All clear
              - paragraph [ref=e193]: Alert activity (last 24h)
            - generic [ref=e219]:
              - paragraph [ref=e220]: System Status
              - generic [ref=e221]:
                - generic [ref=e222]: WebSocket streams
                - generic [ref=e225]: Operational
              - generic [ref=e226]:
                - generic [ref=e227]: Alert engine
                - generic [ref=e230]: Operational
              - generic [ref=e231]:
                - generic [ref=e232]: AI service
                - generic [ref=e235]: Operational
              - generic [ref=e236]:
                - generic [ref=e237]: Database sync
                - generic [ref=e240]: Operational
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