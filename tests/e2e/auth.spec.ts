import { test, expect } from '@playwright/test';

test.describe('Auth Flow', () => {
  const timestamp = Date.now();
  const username = `testuser_${timestamp}`;
  const password = 'Password123!';

  test('should allow a new user to sign up and view dashboard', async ({ page }) => {
    await page.goto('/signup');

    // Fill out the signup form
    await page.fill('input[type="text"][placeholder*="Full Name"]', 'Test User');
    await page.fill('input[type="text"][placeholder*="Username"]', username);
    await page.fill('input[type="password"]', password);

    // Submit the form
    await page.click('button:has-text("Create Account")');

    // Wait for redirect to dashboard
    await page.waitForURL('/dashboard');
    
    // Check if dashboard elements are visible
    await expect(page.locator('h1', { hasText: 'Dashboard' })).toBeVisible();
    await expect(page.locator('text=You Owe')).toBeVisible();
    await expect(page.locator('text=Owed to You')).toBeVisible();
  });

  test('should allow user to log out and log back in', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login');

    // Login with the created credentials
    await page.fill('input[type="text"]', username);
    await page.fill('input[type="password"]', password);
    await page.click('button:has-text("Sign In")');

    // Wait for redirect
    await page.waitForURL('/dashboard');
    await expect(page.locator('h1', { hasText: 'Dashboard' })).toBeVisible();

    // Log out
    await page.click('button:has-text("Log out")');
    await page.waitForURL('/login');
    await expect(page.locator('h2', { hasText: 'Welcome back' })).toBeVisible();
  });
});
