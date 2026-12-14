import { test, expect } from '@playwright/test';

test('Debug: Check button titles', async ({ page }) => {
  await page.goto('/');
  
  // Find all buttons and their titles
  const buttons = page.locator('button');
  const count = await buttons.count();
  console.log('Button count:', count);
  
  for (let i = 0; i < count; i++) {
    const btn = buttons.nth(i);
    const title = await btn.getAttribute('title');
    const text = await btn.textContent();
    console.log(`Button ${i}: title="${title}", text="${text}"`);
  }
});
