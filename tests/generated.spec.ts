import { test, expect } from '../config/setup.js';

const baseURL = 'http://customeronecrm.com';

test.describe('CustomerOne CRM Login Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(baseURL);
  });

  test('should allow a user to log in with valid credentials', async ({ page }) => {
    const username = 'valid_username';
    const password = 'valid_password';

    await page.locator('input[name="username"]').fill(username);
    await page.locator('input[name="password"]').fill(password);
    await page.locator('button#login').click();

    // Add assertions to validate successful login, for example:
    // await expect(page).toHaveURL(/dashboard/);
    // await expect(page.locator('div.alert.alert-success')).toContainText('Login successful');
  });

  test('should display an error message with invalid credentials', async ({ page }) => {
    const username = 'invalid_username';
    const password = 'invalid_password';

    await page.locator('input[name="username"]').fill(username);
    await page.locator('input[name="password"]').fill(password);
    await page.locator('button#login').click();

    // Add assertions to validate error message display, for example:
    // await expect(page.locator('div.alert.alert-danger')).toContainText('Invalid credentials');
  });

  test('should handle empty username and password fields', async ({ page }) => {
    await page.locator('button#login').click();

    // Add assertions to validate error message display, for example:
    // await expect(page.locator('div.alert.alert-danger')).toContainText('Username is required');
    // await expect(page.locator('div.alert.alert-danger')).toContainText('Password is required');
  });

  test('should display reset password modal when forgot password link clicked', async ({ page }) => {
    await page.locator('a#forgotPassword').click();
    await expect(page.locator('div#resetPasswordModal')).toBeVisible();
  });

  test('should enable reset button when email is entered', async ({ page }) => {
    await page.locator('a#forgotPassword').click();
    await page.locator('input#email').fill('test@example.com');
    await expect(page.locator('button#resetPassword')).toBeEnabled();
  });

  test('should disable reset button when email is empty', async ({ page }) => {
    await page.locator('a#forgotPassword').click();
    await expect(page.locator('button#resetPassword')).toBeDisabled();
  });

  test('should show alert message when reset password request success', async ({ page }) => {
    await page.locator('a#forgotPassword').click();
    await page.locator('input#email').fill('test@example.com');
    
    // Mock the AJAX request to simulate a successful response.
    await page.route(
        '/user/sendResetPasswordLink',
        async (route) => {
          await route.fulfill({
            status: 200,
            contentType: 'application/',
            body: JSON.stringify({ message: 'Password reset link sent' }),
          });
        }
    );

    await page.locator('button#resetPassword').click();

    // Assert that the alert message is displayed.
    await expect(page.locator('div#resetAlert')).toBeVisible();
    await expect(page.locator('div#resetAlert #message')).toHaveText("Password reset link has been send to your registered email address.");
  });
});
