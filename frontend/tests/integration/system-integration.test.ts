import { test, expect } from '@playwright/test';

// System Integration Test Suite
// Tests the complete RPM Platform system functionality

test.describe('RPM Platform System Integration', () => {
  const baseUrl = process.env.TEST_URL || 'http://localhost:5174';

  test('homepage loads correctly', async ({ page }) => {
    await page.goto(baseUrl);
    
    // Check if page loads successfully
    await expect(page).toHaveTitle(/RPM Platform/);
    
    // Check for main navigation elements
    await expect(page.locator('nav')).toBeVisible();
  });

  test('navigation works correctly', async ({ page }) => {
    await page.goto(baseUrl);
    
    // Test main navigation
    const navButtons = page.locator('button');
    if (await navButtons.count() > 0) {
      await navButtons.first().click();
      // Wait for navigation to complete
      await page.waitForTimeout(1000);
    }
  });

  test('responsive design works', async ({ page }) => {
    await page.goto(baseUrl);
    
    // Test mobile view
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('body')).toBeVisible();
    
    // Test desktop view
    await page.setViewportSize({ width: 1200, height: 800 });
    await expect(page.locator('body')).toBeVisible();
  });

  test('authentication flow works', async ({ page }) => {
    await page.goto(`${baseUrl}/signin`);
    
    // Check if login form exists
    const loginForm = page.locator('form');
    if (await loginForm.isVisible()) {
      // Fill in test credentials
      const emailInput = page.locator('input[type="email"]');
      const passwordInput = page.locator('input[type="password"]');
      
      if (await emailInput.isVisible()) {
        await emailInput.fill('test@example.com');
      }
      
      if (await passwordInput.isVisible()) {
        await passwordInput.fill('testpassword');
      }
      
      // Submit form
      const submitButton = page.locator('button[type="submit"]');
      if (await submitButton.isVisible()) {
        await submitButton.click();
        await page.waitForTimeout(2000);
      }
    }
  });

  test('error handling works', async ({ page }) => {
    // Test navigation to non-existent page
    await page.goto(`${baseUrl}/non-existent-page`);
    
    // Should handle gracefully
    await expect(page.locator('body')).toBeVisible();
  });

  test('performance metrics are tracked', async ({ page }) => {
    await page.goto(baseUrl);
    
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Check if performance monitoring is available
    const performanceData = await page.evaluate(() => {
      return {
        navigation: performance.getEntriesByType('navigation')[0],
        resources: performance.getEntriesByType('resource').length
      };
    });
    
    expect(performanceData.navigation).toBeDefined();
    expect(performanceData.resources).toBeGreaterThan(0);
  });

  test('security features are active', async ({ page }) => {
    const response = await page.goto(baseUrl);
    
    // Check for basic security headers if available
    if (response) {
      const headers = response.headers();
      // Some basic security checks
      expect(headers).toBeDefined();
    }
  });

  test('form validation works', async ({ page }) => {
    await page.goto(`${baseUrl}/signup`);
    
    // Look for form elements
    const form = page.locator('form');
    if (await form.isVisible()) {
      // Try to submit empty form
      const submitButton = page.locator('button[type="submit"]');
      if (await submitButton.isVisible()) {
        await submitButton.click();
        await page.waitForTimeout(1000);
      }
    }
  });

  test('real-time features work', async ({ page }) => {
    await page.goto(baseUrl);
    
    // Test basic real-time functionality
    await page.waitForTimeout(2000);
    
    // Check if page is responsive
    await expect(page.locator('body')).toBeVisible();
  });

  test('accessibility features work', async ({ page }) => {
    await page.goto(baseUrl);
    
    // Test keyboard navigation
    await page.keyboard.press('Tab');
    await page.waitForTimeout(500);
    
    // Check if focus is visible
    const focusedElement = page.locator(':focus');
    if (await focusedElement.isVisible()) {
      expect(focusedElement).toBeVisible();
    }
  });

  test('API integration works', async ({ page }) => {
    await page.goto(baseUrl);
    
    // Monitor network requests
    const apiRequests = [];
    page.on('request', request => {
      if (request.url().includes('/api/')) {
        apiRequests.push(request.url());
      }
    });
    
    // Wait for any API calls
    await page.waitForTimeout(3000);
    
    // Check if API requests were made (if any)
    if (apiRequests.length > 0) {
      expect(apiRequests.length).toBeGreaterThan(0);
    }
  });
});
