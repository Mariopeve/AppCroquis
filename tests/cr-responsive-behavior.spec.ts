import { test, expect } from '@playwright/test';

test.describe('Responsive Behavior', () => {
  // CR-21: Viewport 1280x720
  test('CR-21: Viewport 1280x720 - canvas visible and responsive', async ({ page }) => {
    await setViewport(page, 1280, 720);
    await page.goto('/');
    await page.waitForSelector('canvas', { state: 'visible', timeout: 10000 });
    
    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible();
    // Check canvas has reasonable dimensions
    const { width, height } = await canvas.evaluate((c: HTMLCanvasElement) => ({
      width: c.clientWidth,
      height: c.clientHeight
    }));
    expect(width).toBeGreaterThan(0);
    expect(height).toBeGreaterThan(0);
  });

  // CR-22: Viewport 1920x1080
  test('CR-22: Viewport 1920x1080 - canvas visible and responsive', async ({ page }) => {
    await setViewport(page, 1920, 1080);
    await page.goto('/');
    await page.waitForSelector('canvas', { state: 'visible', timeout: 10000 });
    
    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible();
    const { width, height } = await canvas.evaluate((c: HTMLCanvasElement) => ({
      width: c.clientWidth,
      height: c.clientHeight
    }));
    expect(width).toBeGreaterThan(0);
    expect(height).toBeGreaterThan(0);
  });

  // CR-23: Viewport 768x1024 (portrait)
  test('CR-23: Viewport 768x1024 - canvas visible and responsive', async ({ page }) => {
    await setViewport(page, 768, 1024);
    await page.goto('/');
    await page.waitForSelector('canvas', { state: 'visible', timeout: 10000 });
    
    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible();
    const { width, height } = await canvas.evaluate((c: HTMLCanvasElement) => ({
      width: c.clientWidth,
      height: c.clientHeight
    }));
    expect(width).toBeGreaterThan(0);
    expect(height).toBeGreaterThan(0);
  });

  // CR-24: Viewport 1024x768 (landscape)
  test('CR-24: Viewport 1024x768 - canvas visible and responsive', async ({ page }) => {
    await setViewport(page, 1024, 768);
    await page.goto('/');
    await page.waitForSelector('canvas', { state: 'visible', timeout: 10000 });
    
    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible();
    const { width, height } = await canvas.evaluate((c: HTMLCanvasElement) => ({
      width: c.clientWidth,
      height: c.clientHeight
    }));
    expect(width).toBeGreaterThan(0);
    expect(height).toBeGreaterThan(0);
  });
});

async function setViewport(page: any, width: number, height: number) {
  await page.setViewportSize({ width, height });
}
