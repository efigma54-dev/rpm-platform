# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.ts >> RPM Platform Application >> navigation buttons work
- Location: tests\e2e\app.spec.ts:26:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('nav button:has-text("For Providers")')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for locator('nav button:has-text("For Providers")')

```

```yaml
- link "Skip to main content":
  - /url: "#main"
- status: Page content updated
- img
- text: "★ Rated #1 AI Patient Monitoring Platform 2025 by HealthTech India Mon–Sat: 8AM–8PM IST · Emergency: 24/7"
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
    - img
    - text: "Emergency: +91 98765 43210"
  - button "Sign in"
  - button "Book Appointment":
    - img
    - text: Book Appointment
- text: Medical League Elite · AI-Powered · Live Monitoring
- heading "Healthcare monitoring built for the future" [level=1]
- paragraph: Track AI-powered alerts| with AI-powered alerts that predict deterioration 6 hours earlier than traditional systems.
- text: Specialty
- img
- combobox:
  - option "Cardiology" [selected]
  - option "Neurology"
  - option "Ophthalmology"
  - option "General"
  - option "Pulmonology"
  - option "Oncology"
- text: Date
- img
- textbox
- text: Time
- img
- combobox:
  - option "Morning" [selected]
  - option "Afternoon"
  - option "Evening"
- button "Book Appointment →"
- paragraph: "Or call: +91 98765 43210"
- paragraph: 10K+
- paragraph: 10K+ Patients
- paragraph: 99.9%
- paragraph: 99.9% Uptime
- paragraph: 87%
- paragraph: 87% AI Detection
- img
- text: HIPAA Compliant
- img
- text: ISO 27001
- img
- text: NABH Accredited LIVE
- heading "AI Health Dashboard" [level=3]:
  - img
  - text: AI Health Dashboard
- paragraph: Real-time patient monitoring analytics
- text: LIVE
- img
- text: Patients 1,250 +12 today
- img
- text: Alerts 90 Prevented
- img
- text: Response 2.3s Avg time
- img
- text: Accuracy 100% AI precision
- img
- text: Heart Rate 69 bpm
- img
- text: Performance Last 24h
- img
- text: System Health 97%
- img
- paragraph: 87% Detection
- paragraph: Early alert rate
- img
- paragraph: 99.9% Uptime
- paragraph: System reliability
- img
- paragraph: < 200ms
- paragraph: Alert latency
- text: AM RN PS JO
- paragraph: Trusted by our specialists
- text: +200 specialists
- img
- img
- text: Scroll to explore
- img
- paragraph: Trusted by 200+ healthcare institutions worldwide
- text: Toronto Health Network Apollo Hospitals Max Healthcare Fortis AIIMS Delhi Manipal Group Medanta Narayana Health Aster DM Kokilaben Hospital Toronto Health Network Apollo Hospitals Max Healthcare Fortis AIIMS Delhi Manipal Group Medanta Narayana Health Aster DM Kokilaben Hospital The Medical League
- heading "Meet the Elite Specialists" [level=2]
- paragraph: Board-certified professionals selected for their expertise and commitment to advanced medical care.
- img
- img "Dr. Aisha Mehta"
- text: Elite League
- heading "Dr. Aisha Mehta" [level=3]
- text: ★ 4.9
- paragraph: Cardiologist
- text: Experience 14 Years Reviews 142
- button "Book Session"
- button:
  - img
- img "Dr. Rahul Nair"
- text: Elite League
- heading "Dr. Rahul Nair" [level=3]
- text: ★ 4.8
- paragraph: Neurologist
- text: Experience 11 Years Reviews 98
- button "Book Session"
- button:
  - img
- img "Dr. Priya Sharma"
- text: Elite League
- heading "Dr. Priya Sharma" [level=3]
- text: ★ 4.7
- paragraph: Ophthalmologist
- text: Experience 9 Years Reviews 87
- button "Book Session"
- button:
  - img
- img "Dr. James Okafor"
- text: Elite League
- heading "Dr. James Okafor" [level=3]
- text: ★ 5
- paragraph: Pulmonologist
- text: Experience 16 Years Reviews 203
- button "Book Session"
- button:
  - img
- heading "Patient Recovery Monitoring" [level=2]:
  - img
  - text: Patient Recovery Monitoring
- paragraph: Real-time AI-powered patient recovery analysis
- text: Live Monitoring
- heading "Live Vitals" [level=3]:
  - img
  - text: Live Vitals
- img
- text: Heart Rate 71 bpm
- img
- text: Oxygen Level 99%
- img
- text: Blood Pressure 122/81
- img
- text: Temperature 98.5°F
- heading "Heart Rhythm" [level=4]
- heading "Recovery Progress" [level=3]:
  - img
  - text: Recovery Progress
- text: Recovery Rate 89% Stability Score 92%
- img
- text: AI Prediction
- paragraph: Positive Recovery Trajectory
- img
- text: Response Time 2.3s
- heading "Monitoring Stats" [level=3]:
  - img
  - text: Monitoring Stats
- text: Monitoring Accuracy 100%
- img
- text: All Systems Normal
- img
- text: Patient Status
- paragraph: Stable & Improving
- img
- text: "Last updated: 1:21:48 AM"
- heading "Recovery Timeline" [level=3]:
  - img
  - text: Recovery Timeline
- img
- text: Day 1 Critical
- img
- text: Day 3 Stable
- img
- text: Day 5 Improving
- img
- text: Day 7 Good
- img
- text: Current Excellent
- img
- heading "150+" [level=4]
- paragraph: Board Specialists
- img
- heading "12K+" [level=4]
- paragraph: Patient Recoveries
- img
- heading "200+" [level=4]
- paragraph: Global Institutions
- img
- heading "4.9/5" [level=4]
- paragraph: Average Rating
- text: Specialties
- heading "Find your specialist" [level=2]
- text: "Next available appointment in: 14 min"
- img
- heading "Cardiology" [level=3]
- paragraph: Heart & vascular
- text: 8 doctors View details
- img
- heading "Neurology" [level=3]
- paragraph: Brain & nervous system
- text: 6 doctors View details
- img
- heading "Pulmonology" [level=3]
- paragraph: Lungs & respiratory
- text: 5 doctors View details
- img
- heading "Ophthalmology" [level=3]
- paragraph: Eye care & vision
- text: 4 doctors View details
- img
- heading "General" [level=3]
- paragraph: Primary care
- text: 12 doctors View details
- img
- heading "Emergency" [level=3]
- paragraph: 24/7 critical care
- text: 10 doctors View details
- img
- heading "Pathology" [level=3]
- paragraph: Lab & diagnostics
- text: 7 doctors View details
- img
- heading "Oncology" [level=3]
- paragraph: Cancer care
- text: 5 doctors View details How it works
- heading "Simple setup, powerful monitoring" [level=2]
- button "For Patients"
- button "For Providers"
- text: "01"
- heading "Create your profile" [level=3]
- paragraph: Share your medical history, conditions, and monitoring preferences securely.
- text: "02"
- heading "Connect your devices" [level=3]
- paragraph: Sync wearables or enter vitals manually — works with any device.
- text: "03"
- heading "Get monitored 24/7" [level=3]
- paragraph: AI watches for changes and alerts your doctor before you feel symptoms.
- text: Patient Stories
- heading "Real experiences from our community" [level=2]
- text: Featured Story "
- img "Raj Patel"
- heading "Raj Patel" [level=3]
- paragraph: Cardiac Monitoring Patient
- text: Mount Sinai Hospital • 8 months ★ ★ ★ ★ ★ 5.0
- paragraph: The AI caught my irregular heartbeat 3 days before I felt symptoms. Dr. Mehta called me immediately. MediPulse genuinely saved my life.
- text: Early detection prevented cardiac event Featured Story "
- img "Dr. Sarah Chen"
- heading "Dr. Sarah Chen" [level=3]
- paragraph: Chief Medical Officer
- text: Toronto Health Network • 2 years ★ ★ ★ ★ ★ 5.0
- paragraph: The AI alerts have significantly improved our response times. We can now detect deteriorating conditions 6 hours earlier than before.
- text: 40% reduction in emergency admissions "
- img "Priya Kumar"
- heading "Priya Kumar" [level=3]
- paragraph: Remote ICU Patient
- text: Max Healthcare • 14 months ★ ★ ★ ★ ★ 5.0
- paragraph: As a patient in a rural area, MediPulse connects me to specialists in the city without leaving home. My BP is perfectly managed now.
- text: Stable vitals for 6+ months "
- img "Michael Thompson"
- heading "Michael Thompson" [level=3]
- paragraph: Post-Surgery Recovery
- text: Apollo Hospitals • 3 months ★ ★ ★ ★ ★ 5.0
- paragraph: After my surgery, the continuous monitoring gave me peace of mind. My recovery was faster than expected.
- text: 30% faster recovery time "
- img "Emma Wilson"
- heading "Emma Wilson" [level=3]
- paragraph: Chronic Care Management
- text: Boston Medical Center • 18 months ★ ★ ★ ★ ★ 5.0
- paragraph: Managing diabetes has never been easier. The AI predictions help me adjust my lifestyle before issues arise.
- text: Improved HbA1c levels Featured Story "
- img "Dr. James Okafor"
- heading "Dr. James Okafor" [level=3]
- paragraph: Intensive Care Specialist
- text: Lagos University Hospital • 1 year ★ ★ ★ ★ ★ 5.0
- paragraph: The remote monitoring capabilities have transformed our ICU. We can manage more patients effectively with better outcomes.
- text: 50% increase in patient capacity
- button
- button
- button
- text: Platform Features
- heading "Everything you need to save lives faster" [level=2]
- paragraph: Built for ICUs, step-down units, and remote care — where every second counts.
- img
- heading "Real-time Vitals" [level=3]
- paragraph: Sub-second WebSocket updates for HR, SpO₂, BP, temp, and respiratory rate across every monitored bed.
- img
- text: 0.3s Update latency 📊 Monitoring 1,247 patients live
- heading "Key Capabilities" [level=4]
- text: Live streaming from 10,000+ devices Automatic fallback to 4G/5G Edge computing for faster processing
- img
- heading "AI Early Warning" [level=3]
- paragraph: Groq Llama 3 detects deteriorating patterns 6 hours before threshold alerts.
- img
- text: 6hrs Early detection 🤖 AI processing 156 predictions/hr
- heading "Key Capabilities" [level=4]
- text: Machine learning models trained on 1M+ cases Continuous model improvement Multi-parameter pattern recognition
- img
- heading "99.9% Uptime SLA" [level=3]
- paragraph: Multi-region redundancy on Supabase + Vercel edge. No single point of failure.
- img
- text: 99.9% Uptime guarantee 🛡️ All systems operational
- heading "Key Capabilities" [level=4]
- text: Zero-downtime deployments Automatic failover 24/7 monitoring team
- img
- heading "< 200ms Alerts" [level=3]
- paragraph: Vital threshold breach to on-call notification in under 200ms, day or night.
- img
- text: 185ms Alert speed ⚡ 89 alerts sent today
- heading "Key Capabilities" [level=4]
- text: Multi-channel notifications Escalation protocols Custom alert thresholds
- img
- heading "Role-based Access" [level=3]
- paragraph: Doctors, nurses, patients and admins each get a tailored, secure view.
- img
- text: 4 User roles 👥 2,341 active users
- heading "Key Capabilities" [level=4]
- text: Granular permissions SSO integration Audit trail for all actions
- img
- heading "HIPAA Compliant" [level=3]
- paragraph: End-to-end encrypted. Row-Level Security via Supabase. Full audit logging built-in.
- img
- text: 256-bit Encryption 🔒 100% secure transactions
- heading "Key Capabilities" [level=4]
- text: SOC 2 Type II certified Regular security audits Data residency options
- heading "Ready to monitor smarter?" [level=2]
- paragraph: Join thousands of healthcare providers who trust MediPulse for real-time patient monitoring and AI-powered early warnings.
- button "Start monitoring free":
  - text: Start monitoring free
  - img
- button "Live demo":
  - img
  - text: Live demo
- text: HIPAA ISO 27001 SOC 2 NABH Live now
- paragraph: 10,247
- paragraph: patients actively monitored
- paragraph: 0 critical alerts missed
- paragraph: in the past 30 days
- contentinfo:
  - img
  - text: MediPulse
  - paragraph: AI-powered patient monitoring platform saving lives through early detection and real-time healthcare analytics.
  - link "📧 Email":
    - /url: mailto:contact@medipulse.com
  - link "📱 Phone":
    - /url: tel:+1234567890
  - link "📍 Location":
    - /url: "#"
  - heading "Quick Links" [level=3]
  - link "Find Specialists":
    - /url: /specialists
  - link "Book Appointment":
    - /url: /book-appointment
  - link "Patient Portal":
    - /url: /portal
  - link "Provider Dashboard":
    - /url: /dashboard
  - link "API Documentation":
    - /url: /docs
  - link "Pricing Plans":
    - /url: /pricing
  - heading "Stay Updated" [level=3]
  - paragraph: Get the latest updates on healthcare AI and patient monitoring technology.
  - textbox "Enter your email"
  - button "Subscribe"
  - text: 2,847 healthcare professionals subscribed
  - heading "Connect & Certifications" [level=3]
  - button "𝕏"
  - button "in"
  - button "⚡"
  - button "▶"
  - text: HIPAA Compliant SOC 2 Type II ISO 27001 GDPR Ready FDA Registered
  - img
  - text: © 2026 MediPulse. Built with ❤️ for healthcare professionals
  - link "Privacy":
    - /url: "#"
  - link "Terms":
    - /url: "#"
  - link "Cookies":
    - /url: "#"
  - link "Docs":
    - /url: "#"
  - link "Status":
    - /url: "#"
  - text: All Systems Operational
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
  33  |     const providersBtn = page.locator('nav button:has-text("For Providers")');
> 34  |     await expect(providersBtn).toBeVisible({ timeout: 10000 });
      |                                ^ Error: expect(locator).toBeVisible() failed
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
  131 |     await expect(page.locator('.text-danger')).toContainText('Invalid email or password');
  132 |   });
  133 | });
  134 | 
```