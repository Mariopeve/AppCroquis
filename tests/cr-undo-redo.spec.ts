import { test, expect } from '@playwright/test';

test.describe('Undo/Redo and History', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('canvas', { state: 'visible', timeout: 10000 });
  });

  // CR-13: Undo - button title is "Deshacer (Ctrl+Z)"
  test('CR-13: Undo', async ({ page }) => {
    // Draw a stroke
    await page.mouse.move(600, 400);
    await page.mouse.down();
    await page.mouse.move(650, 400, { steps: 5 });
    await page.mouse.up();

    // Click undo - title is "Deshacer (Ctrl+Z)"
    const undoBtn = page.locator('button[title="Deshacer (Ctrl+Z)"]');
    await expect(undoBtn).toBeVisible();
    await undoBtn.click();

    await page.waitForTimeout(300);
    
    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible();
  });

  // CR-14: Redo - button title is "Rehacer (Ctrl+Shift+Z / Ctrl+Y)"
  test('CR-14: Redo', async ({ page }) => {
    // Draw a stroke
    await page.mouse.move(600, 400);
    await page.mouse.down();
    await page.mouse.move(650, 400, { steps: 5 });
    await page.mouse.up();

    // Undo first
    const undoBtn = page.locator('button[title="Deshacer (Ctrl+Z)"]');
    await expect(undoBtn).toBeVisible();
    await undoBtn.click();
    await page.waitForTimeout(300);

    // Redo - title is "Rehacer (Ctrl+Shift+Z / Ctrl+Y)"
    const redoBtn = page.locator('button[title="Rehacer (Ctrl+Shift+Z / Ctrl+Y)"]');
    await expect(redoBtn).toBeVisible();
    await redoBtn.click();

    await page.waitForTimeout(300);
    
    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible();
  });

  // CR-15: Complete history sequence
  test('CR-15: Complete history sequence', async ({ page }) => {
    // Draw stroke 1
    await page.mouse.move(500, 350);
    await page.mouse.down();
    await page.mouse.move(550, 350, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(100);

    // Draw stroke 2
    await page.mouse.move(600, 400);
    await page.mouse.down();
    await page.mouse.move(650, 400, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(100);

    // Undo twice
    const undoBtn = page.locator('button[title="Deshacer (Ctrl+Z)"]');
    await expect(undoBtn).toBeVisible();
    await undoBtn.click();
    await page.waitForTimeout(300);
    await undoBtn.click();
    await page.waitForTimeout(300);

    // Redo twice
    const redoBtn = page.locator('button[title="Rehacer (Ctrl+Shift+Z / Ctrl+Y)"]');
    await expect(redoBtn).toBeVisible();
    await redoBtn.click();
    await page.waitForTimeout(300);
    await redoBtn.click();
    await page.waitForTimeout(300);

    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible();
  });
});
