import { test, expect } from '@playwright/test';

test.describe('Registration Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/register');
  });

  test('should display registration form', async ({ page }) => {
    await expect(page.locator('h2')).toHaveText('Create Account');
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.locator('#confirmPassword')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('should show validation errors for empty fields', async ({ page }) => {
    await page.locator('#email').click();
    await page.locator('#password').click();
    await page.locator('#confirmPassword').click();
    await page.locator('h2').click();
    
    await expect(page.locator('text=Email is required')).toBeVisible();
    await expect(page.locator('text=Password is required')).toBeVisible();
  });

  test('should show error for invalid email format', async ({ page }) => {
    await page.locator('#email').fill('invalid-email');
    await page.locator('#password').click();
    
    await expect(page.locator('text=Invalid email format')).toBeVisible();
  });

  test('should show error for short password', async ({ page }) => {
    await page.locator('#password').fill('12345');
    await page.locator('#confirmPassword').click();
    
    await expect(page.locator('text=Password must be at least 6 characters')).toBeVisible();
  });

  test('should show error when passwords do not match', async ({ page }) => {
    await page.locator('#email').fill('test@example.com');
    await page.locator('#password').fill('password123');
    await page.locator('#confirmPassword').fill('different123');
    await page.locator('h2').click();
    
    await expect(page.locator('text=Passwords do not match')).toBeVisible();
  });

  test('should disable submit button when form is invalid', async ({ page }) => {
    const submitButton = page.locator('button[type="submit"]');
    await expect(submitButton).toBeDisabled();
    
    await page.locator('#email').fill('test@example.com');
    await expect(submitButton).toBeDisabled();
    
    await page.locator('#password').fill('password123');
    await expect(submitButton).toBeDisabled();
    
    await page.locator('#confirmPassword').fill('password123');
    await expect(submitButton).toBeEnabled();
  });

  test('should successfully register a new user and navigate to login', async ({ page }) => {
    const timestamp = Date.now();
    const email = `user${timestamp}@example.com`;
    
    await page.locator('#email').fill(email);
    await page.locator('#password').fill('password123');
    await page.locator('#confirmPassword').fill('password123');
    
    await page.locator('button[type="submit"]').click();
    
    const response = await page.waitForResponse(
      response => response.url().includes('/register'),
      { timeout: 10000 }
    );
    
    console.log('Register response status:', response.status());
    const responseBody = await response.json();
    console.log('Register response:', responseBody);
    
    await page.waitForTimeout(1000);
    
    await expect(page).toHaveURL('/login', { timeout: 10000 });
  });

  test('should show error message from server', async ({ page }) => {
    await page.locator('#email').fill('test@example.com');
    await page.locator('#password').fill('password123');
    await page.locator('#confirmPassword').fill('password123');
    
    await page.locator('button[type="submit"]').click();
    
    await expect(page.locator('.error-message')).toBeVisible({ timeout: 5000 });
  });

  test('should show loading state during submission', async ({ page }) => {
    const timestamp = Date.now();
    const email = `user${timestamp}@example.com`;
    
    await page.locator('#email').fill(email);
    await page.locator('#password').fill('password123');
    await page.locator('#confirmPassword').fill('password123');
    
    const submitButton = page.locator('button[type="submit"]');
    
    await page.route('**/register', async (route) => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      await route.continue();
    });
    
    await submitButton.click();
    
    await expect(submitButton).toContainText('Creating Account...');
    await expect(submitButton).toBeDisabled();
  });

  test('should navigate to login page when clicking Sign In button', async ({ page }) => {
    await page.locator('button.btn-secondary').click();
    await expect(page).toHaveURL('/login');
  });

  test('should keep form data when validation fails', async ({ page }) => {
    await page.locator('#email').fill('test@example.com');
    await page.locator('#password').fill('pass123');
    await page.locator('#confirmPassword').fill('diff123');
    
    const submitButton = page.locator('button[type="submit"]');
    await expect(submitButton).toBeDisabled();

    await expect(page.locator('#email')).toHaveValue('test@example.com');
    await expect(page.locator('#password')).toHaveValue('pass123');
  });
});