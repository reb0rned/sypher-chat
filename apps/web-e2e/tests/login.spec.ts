import { test, expect } from '@playwright/test';

test.describe('Login Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('should render login form', async ({ page }) => {
    await expect(page.locator('h2')).toHaveText('Sypher chat');
    await expect(page.locator('input#email')).toBeVisible();
    await expect(page.locator('input#password')).toBeVisible();
    await expect(page.locator('button[type=submit]')).toBeVisible();
  });

  test('should show error on invalid credentials', async ({ page }) => {
    await page.fill('input#email', 'wrong@example.com');
    await page.fill('input#password', '123456');

    await page.click('button[type=submit]');

    await expect(page.locator('.error-message')).toHaveText('Invalid credentials');
  });

  test('should navigate to register page', async ({ page }) => {
    await page.click('button:has-text("Sign Up")');
    await expect(page).toHaveURL(/\/register/);
  });
});
