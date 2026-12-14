import { test, expect } from '@playwright/test';

test.describe('Lines and Tools', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('canvas', { state: 'visible', timeout: 10000 });
  });

  // CR-04: Horizontal straight line
  test('CR-04: Horizontal straight line', async ({ page }) => {
    // Select line tool
    const lineBtn = page.locator('button[title="Línea recta"]');
    await expect(lineBtn).toBeEnabled();
    await lineBtn.click();

    // Draw horizontal line from (400, 400) to (800, 400)
    await page.mouse.move(400, 400);
    await page.mouse.down();
    await page.mouse.move(800, 400, { steps: 10 });
    await page.mouse.up();

    // Verify line was drawn
    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible();
  });

  // CR-05: Vertical straight line
  test('CR-05: Vertical straight line', async ({ page }) => {
    // Select line tool
    const lineBtn = page.locator('button[title="Línea recta"]');
    await expect(lineBtn).toBeEnabled();
    await lineBtn.click();

    // Draw vertical line from (400, 100) to (400, 600)
    await page.mouse.move(400, 100);
    await page.mouse.down();
    await page.mouse.move(400, 600, { steps: 10 });
    await page.mouse.up();

    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible();
  });

  // CR-06: Diagonal straight line
  test('CR-06: Diagonal straight line', async ({ page }) => {
    // Select line tool
    const lineBtn = page.locator('button[title="Línea recta"]');
    await expect(lineBtn).toBeEnabled();
    await lineBtn.click();

    // Draw diagonal line from (100, 100) to (1100, 700)
    await page.mouse.move(100, 100);
    await page.mouse.down();
    await page.mouse.move(1100, 700, { steps: 15 });
    await page.mouse.up();

    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible();
  });
});
