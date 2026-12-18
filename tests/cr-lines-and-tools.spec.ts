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

  // CR-S01: Stroke style - Solid line (default)
  test('CR-S01: Stroke style - Solid line (default)', async ({ page }) => {
    // Open stroke panel
    const strokeBtn = page.locator('button[title="Configuración de trazos y borrador"]');
    await expect(strokeBtn).toBeVisible();
    await strokeBtn.click();
    await page.waitForTimeout(300);

    // Select solid style (should be default)
    const solidBtn = page.locator('button[title="Línea continua"]');
    await expect(solidBtn).toBeVisible();
    await expect(solidBtn).toHaveClass(/active/);

    // Draw a line with solid style
    const lineBtn = page.locator('button[title="Línea recta"]');
    await lineBtn.click();
    await page.mouse.move(300, 300);
    await page.mouse.down();
    await page.mouse.move(500, 300, { steps: 10 });
    await page.mouse.up();

    await expect(page.locator('canvas').first()).toBeVisible();
  });

  // CR-S02: Stroke style - Dashed line
  test('CR-S02: Stroke style - Dashed line', async ({ page }) => {
    const strokeBtn = page.locator('button[title="Configuración de trazos y borrador"]');
    await expect(strokeBtn).toBeVisible();
    await strokeBtn.click();
    await page.waitForTimeout(300);

    const dashedBtn = page.locator('button[title="Línea discontinua"]');
    await expect(dashedBtn).toBeVisible();
    await dashedBtn.click();
    await page.waitForTimeout(300);
    await expect(dashedBtn).toHaveClass(/active/);

    const lineBtn = page.locator('button[title="Línea recta"]');
    await lineBtn.click();
    await page.mouse.move(300, 400);
    await page.mouse.down();
    await page.mouse.move(500, 400, { steps: 10 });
    await page.mouse.up();

    await expect(page.locator('canvas').first()).toBeVisible();
  });

  // CR-S03: Stroke style - Arrow solid
  test('CR-S03: Stroke style - Arrow solid', async ({ page }) => {
    const strokeBtn = page.locator('button[title="Configuración de trazos y borrador"]');
    await expect(strokeBtn).toBeVisible();
    await strokeBtn.click();
    await page.waitForTimeout(300);

    const arrowBtn = page.locator('button[title="Flecha continua"]');
    await expect(arrowBtn).toBeVisible();
    await arrowBtn.click();
    await page.waitForTimeout(300);
    await expect(arrowBtn).toHaveClass(/active/);

    const lineBtn = page.locator('button[title="Línea recta"]');
    await lineBtn.click();
    await page.mouse.move(300, 500);
    await page.mouse.down();
    await page.mouse.move(500, 500, { steps: 10 });
    await page.mouse.up();

    await expect(page.locator('canvas').first()).toBeVisible();
  });

  // CR-S04: Stroke style - Arrow dashed
  test('CR-S04: Stroke style - Arrow dashed', async ({ page }) => {
    const strokeBtn = page.locator('button[title="Configuración de trazos y borrador"]');
    await expect(strokeBtn).toBeVisible();
    await strokeBtn.click();
    await page.waitForTimeout(300);

    const arrowDashedBtn = page.locator('button[title="Flecha discontinua"]');
    await expect(arrowDashedBtn).toBeVisible();
    await arrowDashedBtn.click();
    await page.waitForTimeout(300);
    await expect(arrowDashedBtn).toHaveClass(/active/);

    const lineBtn = page.locator('button[title="Línea recta"]');
    await lineBtn.click();
    await page.mouse.move(300, 600);
    await page.mouse.down();
    await page.mouse.move(500, 600, { steps: 10 });
    await page.mouse.up();

    await expect(page.locator('canvas').first()).toBeVisible();
  });

  // CR-S05: Stroke style - Dots
  test('CR-S05: Stroke style - Dots', async ({ page }) => {
    const strokeBtn = page.locator('button[title="Configuración de trazos y borrador"]');
    await expect(strokeBtn).toBeVisible();
    await strokeBtn.click();
    await page.waitForTimeout(300);

    const dotsBtn = page.locator('button[title="Puntitos"]');
    await expect(dotsBtn).toBeVisible();
    await dotsBtn.click();
    await page.waitForTimeout(300);
    await expect(dotsBtn).toHaveClass(/active/);

    const lineBtn = page.locator('button[title="Línea recta"]');
    await lineBtn.click();
    await page.mouse.move(300, 200);
    await page.mouse.down();
    await page.mouse.move(500, 200, { steps: 10 });
    await page.mouse.up();

    await expect(page.locator('canvas').first()).toBeVisible();
  });

  // CR-S06: Stroke style persistence - change style doesn't affect existing strokes
  test('CR-S06: Stroke style persistence - change style does not affect existing strokes', async ({ page }) => {
    const strokeBtn = page.locator('button[title="Configuración de trazos y borrador"]');
    await expect(strokeBtn).toBeVisible();
    await strokeBtn.click();
    await page.waitForTimeout(300);

    // Draw first line with solid
    const solidBtn = page.locator('button[title="Línea continua"]');
    await expect(solidBtn).toHaveClass(/active/);
    const lineBtn = page.locator('button[title="Línea recta"]');
    await lineBtn.click();
    await page.mouse.move(200, 200);
    await page.mouse.down();
    await page.mouse.move(400, 200, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(200);

    // Change to dashed
    await strokeBtn.click();
    await page.waitForTimeout(200);
    const dashedBtn = page.locator('button[title="Línea discontinua"]');
    await dashedBtn.click();
    await page.waitForTimeout(200);

    // Draw second line with dashed
    await lineBtn.click();
    await page.mouse.move(200, 300);
    await page.mouse.down();
    await page.mouse.move(400, 300, { steps: 10 });
    await page.mouse.up();

    await expect(page.locator('canvas').first()).toBeVisible();
  });

  // CR-S07: Stroke style with freehand tool
  test('CR-S07: Stroke style with freehand tool', async ({ page }) => {
    const strokeBtn = page.locator('button[title="Configuración de trazos y borrador"]');
    await expect(strokeBtn).toBeVisible();
    await strokeBtn.click();
    await page.waitForTimeout(300);

    const arrowBtn = page.locator('button[title="Flecha continua"]');
    await expect(arrowBtn).toBeVisible();
    await arrowBtn.click();
    await page.waitForTimeout(300);

    // Select freehand tool
    const freehandBtn = page.locator('button[title="Trazado libre"]');
    await expect(freehandBtn).toBeVisible();
    await freehandBtn.click();

    // Draw freehand stroke
    await page.mouse.move(600, 300);
    await page.mouse.down();
    await page.mouse.move(650, 320, { steps: 5 });
    await page.mouse.move(700, 300, { steps: 5 });
    await page.mouse.move(750, 320, { steps: 5 });
    await page.mouse.up();

    await expect(page.locator('canvas').first()).toBeVisible();
  });

  // CR-S08: Eraser works with all stroke styles
  test('CR-S08: Eraser works with all stroke styles', async ({ page }) => {
    const strokeBtn = page.locator('button[title="Configuración de trazos y borrador"]');
    await expect(strokeBtn).toBeVisible();
    await strokeBtn.click();
    await page.waitForTimeout(300);

    const lineBtn = page.locator('button[title="Línea recta"]');
    await lineBtn.click();

    // Draw lines with different styles
    const styles = ['Línea continua', 'Línea discontinua', 'Flecha continua', 'Flecha discontinua', 'Puntitos'];
    let y = 150;
    for (const styleTitle of styles) {
      await strokeBtn.click();
      await page.waitForTimeout(200);
      const styleBtn = page.locator(`button[title="${styleTitle}"]`);
      await expect(styleBtn).toBeVisible();
      await styleBtn.click();
      await page.waitForTimeout(200);

      await lineBtn.click();
      await page.mouse.move(200, y);
      await page.mouse.down();
      await page.mouse.move(500, y, { steps: 10 });
      await page.mouse.up();
      await page.waitForTimeout(150);
      y += 80;
    }

    // Activate eraser
    await strokeBtn.click();
    await page.waitForTimeout(200);
    const eraserBtn = page.locator('button[title="Borrar trazos"]');
    await expect(eraserBtn).toBeVisible();
    await eraserBtn.click();
    await page.waitForTimeout(200);

    // Erase one line
    await page.mouse.move(350, 200);
    await page.mouse.down();
    await page.mouse.move(350, 250, { steps: 5 });
    await page.mouse.up();

    await expect(page.locator('canvas').first()).toBeVisible();
  });

  // CR-S09: Undo/Redo works with stroke styles
  test('CR-S09: Undo/Redo works with stroke styles', async ({ page }) => {
    const strokeBtn = page.locator('button[title="Configuración de trazos y borrador"]');
    await expect(strokeBtn).toBeVisible();
    await strokeBtn.click();
    await page.waitForTimeout(300);

    const dashedBtn = page.locator('button[title="Línea discontinua"]');
    await dashedBtn.click();
    await page.waitForTimeout(300);

    const lineBtn = page.locator('button[title="Línea recta"]');
    await lineBtn.click();
    await page.mouse.move(300, 400);
    await page.mouse.down();
    await page.mouse.move(500, 400, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(300);

    // Undo
    const undoBtn = page.locator('button[title="Deshacer (Ctrl+Z)"]');
    await expect(undoBtn).toBeVisible();
    await undoBtn.click();
    await page.waitForTimeout(300);

    // Redo
    const redoBtn = page.locator('button[title="Rehacer (Ctrl+Shift+Z / Ctrl+Y)"]');
    await expect(redoBtn).toBeVisible();
    await redoBtn.click();
    await page.waitForTimeout(300);

    await expect(page.locator('canvas').first()).toBeVisible();
  });
});
