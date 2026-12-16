import { test, expect } from '@playwright/test';

const viewports = [
  { width: 1280, height: 720, name: '1280x720' },
  { width: 1920, height: 1080, name: '1920x1080' },
];

for (const vp of viewports) {
  test(`Visual check: ${vp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Wait for canvas to be visible
    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible({ timeout: 10000 });

    // Capture full page screenshot
    await page.screenshot({
      path: `tests/visual-${vp.name}.png`,
      fullPage: true,
    });

    // Check title
    await expect(page).toHaveTitle(/CroquisPR/);

    // Check toolbar buttons are styled (not native)
    const buttons = page.locator('.toolbar button');
    await expect(buttons.first()).toBeVisible();

    // Check button has proper styling (not native browser button)
    const firstBtn = buttons.first();
    const bgColor = await firstBtn.evaluate(el => getComputedStyle(el).backgroundColor);
    const borderColor = await firstBtn.evaluate(el => getComputedStyle(el).borderColor);
    const borderRadius = await firstBtn.evaluate(el => getComputedStyle(el).borderRadius);

    console.log(`${vp.name} - Button styles:`, { bgColor, borderColor, borderRadius });

    // Verify not native (native buttons would have system colors)
    expect(bgColor).not.toBe('rgb(255, 255, 255)'); // not default white
    expect(borderRadius).not.toBe('0px'); // should have rounded corners
  });
}
