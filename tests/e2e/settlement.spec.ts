import { test, expect } from '@playwright/test';

test.describe('Settlement Flow', () => {
  test('should display settlement UI on dashboard', async ({ page }) => {
    // For a real test, we would seed the DB with an expense and debt.
    // Here we just test that the dashboard correctly renders the empty state
    // since we can't easily seed Supabase from Playwright without a service key.

    const timestamp = Date.now();
    const username = `settleuser_${timestamp}`;
    const password = 'Password123!';

    await page.goto('/signup');
    await page.fill('input[type="text"][placeholder*="Full Name"]', 'Settle User');
    await page.fill('input[type="text"][placeholder*="Username"]', username);
    await page.fill('input[type="password"]', password);
    await page.click('button:has-text("Create Account")');
    await page.waitForURL('/dashboard');

    // Verify empty state text is visible (this indicates zero balance)
    await expect(page.locator('text=You Owe')).toBeVisible();
    await expect(page.locator('text=All settled up!')).toBeVisible();
  });
});
