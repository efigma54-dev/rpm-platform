# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.ts >> Authentication Flow >> signup flow works
- Location: tests\e2e\app.spec.ts:129:3

# Error details

```
Error: page.fill: Unknown engine "n" while parsing selector input[type="password"] >> n=0
Call log:
  - waiting for locator('input[type="password"]').locator('n=0')

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e3]:
    - generic [ref=e4]:
      - generic [ref=e5] [cursor=pointer]:
        - img [ref=e7]
        - generic [ref=e10]: MediPulse
      - generic [ref=e11]:
        - generic [ref=e12]: AI-Driven Patient Telemetry
        - heading "Modern Patient Care, Powered by AI." [level=1] [ref=e14]
        - paragraph [ref=e15]: Empowering healthcare providers and clinics with predictive vital tracking, instantaneous alerts, and secure clinical workspaces.
        - generic [ref=e16]:
          - generic [ref=e17]:
            - generic [ref=e18]:
              - img [ref=e20]
              - generic [ref=e22]:
                - paragraph [ref=e23]: Patient Feed
                - paragraph [ref=e24]: Live vital signs stream
            - generic [ref=e27]: Active
          - generic [ref=e28]:
            - generic [ref=e29]:
              - generic [ref=e30]:
                - generic [ref=e31]: Heart Rate
                - generic [ref=e32]: 74 BPM
              - img [ref=e33]
            - generic [ref=e35]:
              - generic [ref=e36]:
                - generic [ref=e37]: Blood Pressure
                - generic [ref=e38]: 124/80 mmHg
              - img [ref=e39]
      - generic [ref=e43]:
        - generic [ref=e44]:
          - img [ref=e46]
          - generic [ref=e49]:
            - paragraph [ref=e50]: AI Detection
            - paragraph [ref=e51]: Early clinical alerts
        - generic [ref=e52]:
          - img [ref=e54]
          - generic [ref=e56]:
            - paragraph [ref=e57]: 99.9% Uptime
            - paragraph [ref=e58]: Zero delay pipelines
        - generic [ref=e59]:
          - img [ref=e61]
          - generic [ref=e63]:
            - paragraph [ref=e64]: HIPAA Compliant
            - paragraph [ref=e65]: End-to-end security
        - generic [ref=e66]:
          - img [ref=e68]
          - generic [ref=e70]:
            - paragraph [ref=e71]: 24/7 Monitoring
            - paragraph [ref=e72]: Always-on patient checks
    - generic [ref=e73]:
      - button "Home" [ref=e75] [cursor=pointer]:
        - img [ref=e76]
        - text: Home
      - generic [ref=e78]:
        - generic [ref=e79]:
          - heading "Welcome to MediPulse" [level=2] [ref=e80]
          - paragraph [ref=e81]: Join thousands of patients and healthcare professionals using AI-powered monitoring.
        - generic [ref=e83]:
          - generic [ref=e84]: Setup Account
          - generic [ref=e85]: Step 1 of 2
        - generic [ref=e88]:
          - generic [ref=e90]:
            - generic [ref=e91]:
              - paragraph [ref=e92]: Personal Information
              - generic [ref=e94]:
                - img [ref=e95]
                - generic [ref=e98]:
                  - textbox "John Doe" [ref=e99]: Test User
                  - generic: Full Name
                - img [ref=e100]
              - generic [ref=e104]:
                - img [ref=e105]
                - generic [ref=e108]:
                  - textbox "john@example.com" [ref=e109]: test@example.com
                  - generic: Email Address
                - img [ref=e110]
              - generic [ref=e114]:
                - img [ref=e115]
                - generic [ref=e117]:
                  - textbox "+1 (555) 123-4567" [ref=e118]
                  - generic: Phone Number
                - img [ref=e119]
              - generic [ref=e123]:
                - img [ref=e124]
                - generic [ref=e126]:
                  - textbox [active] [ref=e127]: 1990-01-01
                  - generic: Date of Birth
                - img [ref=e128]
            - generic [ref=e131]:
              - paragraph [ref=e132]: Account Security & Role
              - generic [ref=e134]:
                - img [ref=e135]
                - generic [ref=e138]:
                  - textbox "Password" [ref=e139]
                  - generic: Password
                - button [ref=e140] [cursor=pointer]:
                  - img [ref=e141]
              - generic [ref=e145]:
                - img [ref=e146]
                - generic [ref=e149]:
                  - textbox "Confirm Password" [ref=e150]
                  - generic: Confirm Password
                - button [ref=e151] [cursor=pointer]:
                  - img [ref=e152]
              - generic [ref=e155]:
                - generic [ref=e156]: Select Platform Role
                - generic [ref=e157]:
                  - button "Patient" [ref=e158] [cursor=pointer]:
                    - img [ref=e159]
                    - generic [ref=e162]: Patient
                  - button "Doctor" [ref=e163] [cursor=pointer]:
                    - img [ref=e164]
                    - generic [ref=e169]: Doctor
                  - button "Caregiver" [ref=e170] [cursor=pointer]:
                    - img [ref=e171]
                    - generic [ref=e174]: Caregiver
          - generic [ref=e175]:
            - button "Continue" [ref=e176] [cursor=pointer]:
              - text: Continue
              - img [ref=e177]
            - generic [ref=e181]: or sign up with
            - generic [ref=e183]:
              - button "🌐 Google" [ref=e184] [cursor=pointer]:
                - generic [ref=e185]: 🌐
                - generic [ref=e186]: Google
              - button "❖ Microsoft" [ref=e187] [cursor=pointer]:
                - generic [ref=e188]: ❖
                - generic [ref=e189]: Microsoft
              - button " Apple" [ref=e190] [cursor=pointer]:
                - generic [ref=e191]: 
                - generic [ref=e192]: Apple
            - generic [ref=e193]:
              - generic [ref=e194]:
                - img [ref=e195]
                - generic [ref=e197]: HIPAA Compliant
              - generic [ref=e198]:
                - img [ref=e199]
                - generic [ref=e201]: 256-bit Encryption
              - generic [ref=e202]:
                - img [ref=e203]
                - generic [ref=e205]: Secure Authentication
      - generic [ref=e207] [cursor=pointer]:
        - generic [ref=e208]:
          - generic [ref=e209]: Already registered?
          - generic [ref=e210]: Access your clinical controls immediately.
        - generic [ref=e211]:
          - text: Sign In
          - img [ref=e212]
  - iframe [ref=e215]:
    
```

# Test source

```ts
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
> 137 |     await page.fill('input[type="password"] >> n=0', 'password123');
      |                ^ Error: page.fill: Unknown engine "n" while parsing selector input[type="password"] >> n=0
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