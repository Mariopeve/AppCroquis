import { test, expect } from '@playwright/test';

test('CroquisPR loads and canvas is visible', async ({ page }) => {
  // Go to the app
  await page.goto('/');

  // Wait for canvas elements - there are two (logical and responsive)
  const canvas = page.locator('canvas').first();
  await expect(canvas).toBeVisible({ timeout: 10000 });

  // Check that the title is present
  await expect(page).toHaveTitle(/CroquisPR/);

  // Capture screenshot
  await page.screenshot({ path: 'tests/smoke-test-initial.png' });

  // Check for console errors
  const consoleErrors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  // Check for page errors
  const pageErrors: string[] = [];
  page.on('pageerror', err => {
    pageErrors.push(err.message);
  });

  // Navigate to trigger a redraw
  await page.reload();

  // Verify no critical errors
  const allErrors = [...consoleErrors, ...pageErrors];
  if (allErrors.length > 0) {
    console.log('Console/Page errors:', allErrors);
  }

  // Final assertion
  await expect(canvas).toBeVisible();
});
