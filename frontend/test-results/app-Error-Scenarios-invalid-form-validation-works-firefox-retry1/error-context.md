# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.ts >> Error Scenarios >> invalid form validation works
- Location: tests\e2e\app.spec.ts:216:3

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: page.click: Test timeout of 60000ms exceeded.
Call log:
  - waiting for locator('button[type="submit"]')
    - locator resolved to <button disabled type="submit" class="w-full rounded-2xl py-3.5 px-4 font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 select-none outline-none bg-bg-border/60 text-text-muted border border-bg-border cursor-not-allowed">…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
      - waiting 100ms
    76 × waiting for element to be visible, enabled and stable
       - element is not enabled
     - retrying click action
       - waiting 500ms
    - waiting for element to be visible, enabled and stable

```

# Page snapshot

```yaml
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
              - generic [ref=e32]: 78 BPM
            - img [ref=e33]
          - generic [ref=e35]:
            - generic [ref=e36]:
              - generic [ref=e37]: Blood Pressure
              - generic [ref=e38]: 115/76 mmHg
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
    - generic [ref=e79]:
      - generic [ref=e80]:
        - heading "Welcome to MediPulse" [level=2] [ref=e81]
        - paragraph [ref=e82]: Join thousands of patients and healthcare professionals using AI-powered monitoring.
      - generic [ref=e84]:
        - generic [ref=e85]: Setup Account
        - generic [ref=e86]: Step 1 of 2
      - generic [ref=e89]:
        - generic [ref=e91]:
          - generic [ref=e92]:
            - paragraph [ref=e93]: Personal Information
            - generic [ref=e95]:
              - img [ref=e96]
              - generic [ref=e99]:
                - textbox "John Doe" [ref=e100]
                - generic: Full Name
            - generic [ref=e102]:
              - img [ref=e103]
              - generic [ref=e106]:
                - textbox "john@example.com" [ref=e107]
                - generic: Email Address
            - generic [ref=e109]:
              - img [ref=e110]
              - generic [ref=e112]:
                - textbox "+1 (555) 123-4567" [ref=e113]
                - generic: Phone Number
            - generic [ref=e115]:
              - img [ref=e116]
              - generic [ref=e121]:
                - textbox [ref=e122]
                - generic: Date of Birth
          - generic [ref=e123]:
            - paragraph [ref=e124]: Account Security & Role
            - generic [ref=e126]:
              - img [ref=e127]
              - generic [ref=e130]:
                - textbox "Password" [ref=e131]
                - generic: Password
              - button [ref=e132] [cursor=pointer]:
                - img [ref=e133]
            - generic [ref=e137]:
              - img [ref=e138]
              - generic [ref=e141]:
                - textbox "Confirm Password" [ref=e142]
                - generic: Confirm Password
              - button [ref=e143] [cursor=pointer]:
                - img [ref=e144]
            - generic [ref=e147]:
              - generic [ref=e148]: Select Platform Role
              - generic [ref=e149]:
                - button "Patient" [ref=e150] [cursor=pointer]:
                  - img [ref=e151]
                  - generic [ref=e154]: Patient
                - button "Doctor" [ref=e155] [cursor=pointer]:
                  - img [ref=e156]
                  - generic [ref=e161]: Doctor
                - button "Caregiver" [ref=e162] [cursor=pointer]:
                  - img [ref=e163]
                  - generic [ref=e166]: Caregiver
        - generic [ref=e167]:
          - button "Continue" [disabled] [ref=e168]:
            - text: Continue
            - img [ref=e169]
          - generic [ref=e173]: or sign up with
          - generic [ref=e175]:
            - button "🌐 Google" [ref=e176] [cursor=pointer]:
              - generic [ref=e177]: 🌐
              - generic [ref=e178]: Google
            - button "❖ Microsoft" [ref=e179] [cursor=pointer]:
              - generic [ref=e180]: ❖
              - generic [ref=e181]: Microsoft
            - button " Apple" [ref=e182] [cursor=pointer]:
              - generic [ref=e183]: 
              - generic [ref=e184]: Apple
          - generic [ref=e185]:
            - generic [ref=e186]:
              - img [ref=e187]
              - generic [ref=e189]: HIPAA Compliant
            - generic [ref=e190]:
              - img [ref=e191]
              - generic [ref=e193]: 256-bit Encryption
            - generic [ref=e194]:
              - img [ref=e195]
              - generic [ref=e197]: Secure Authentication
    - generic [ref=e199] [cursor=pointer]:
      - generic [ref=e200]:
        - generic [ref=e201]: Already registered?
        - generic [ref=e202]: Access your clinical controls immediately.
      - generic [ref=e203]:
        - text: Sign In
        - img [ref=e204]
```

# Test source

```ts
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
> 220 |     await page.click('button[type="submit"]');
      |                ^ Error: page.click: Test timeout of 60000ms exceeded.
  221 | 
  222 |     // Should show validation errors
  223 |     await expect(page.locator('.validation-error')).toBeVisible();
  224 |   });
  225 | });
  226 | 
```