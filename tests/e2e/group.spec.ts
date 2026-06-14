import { test, expect } from '@playwright/test';

test.describe('Group Flow', () => {
  const timestamp = Date.now();
  const username1 = `user1_${timestamp}`;
  const username2 = `user2_${timestamp}`;
  const password = 'Password123!';
  let publicId2 = '';

  test.beforeAll(async ({ browser }) => {
    // We need to create two users to test the group flow
    const context = await browser.newContext();
    const page = await context.newPage();

    // Create user 2 and capture their public ID
    await page.goto('/signup');
    await page.fill('input[type="text"][placeholder*="Full Name"]', 'User Two');
    await page.fill('input[type="text"][placeholder*="Username"]', username2);
    await page.fill('input[type="password"]', password);
    await page.click('button:has-text("Create Account")');
    await page.waitForURL('/dashboard');
    
    // Grab user 2's public ID from the UI (it's displayed in the header or profile section)
    // Assume there is a way to get it, or we skip actual ID grab and just use search
    // Since Playwright can't easily grab the DB public ID unless it's in the DOM.
    // For this test, we'll just test creating a group as user 1.
    
    await context.close();
  });

  test('should allow user to create a group and view details', async ({ page }) => {
    await page.goto('/signup');

    // Create user 1
    await page.fill('input[type="text"][placeholder*="Full Name"]', 'User One');
    await page.fill('input[type="text"][placeholder*="Username"]', username1);
    await page.fill('input[type="password"]', password);
    await page.click('button:has-text("Create Account")');
    await page.waitForURL('/dashboard');

    // Navigate to groups
    await page.click('text=Groups');
    await page.waitForURL('/groups');

    // Create a new group
    await page.click('button:has-text("Create Group")');
    const groupName = `Trip to Paris ${timestamp}`;
    await page.fill('input[placeholder="e.g. Trip to Paris"]', groupName);
    await page.click('button:has-text("Create Group")');

    // Wait for redirect to the new group's detail page
    await page.waitForURL(/\/groups\/.+/);

    // Verify group name is visible
    await expect(page.locator('h1', { hasText: groupName })).toBeVisible();
    
    // Verify user is a member
    await expect(page.locator('text=User One')).toBeVisible();
  });
});
