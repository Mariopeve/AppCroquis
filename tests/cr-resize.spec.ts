import { test, expect, Page } from '@playwright/test';

// Pruebas de redimensionado proporcional de vehículos y escenarios.
// Interactúan con las asas reales (ratón) y comprueban el resultado leyendo el .croquispr guardado.

interface Elem {
  id: string;
  type: 'vehicle' | 'scenario';
  vehicleType?: string;
  scenarioType?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

type Corner = 'tl' | 'tr' | 'bl' | 'br';
const SIGNS: Record<Corner, [number, number]> = { tl: [-1, -1], tr: [1, -1], bl: [-1, 1], br: [1, 1] };
const OPPOSITE: Record<Corner, Corner> = { tl: 'br', tr: 'bl', bl: 'tr', br: 'tl' };
const ORANGE = [213, 115, 64];

const car = (over: Partial<Elem> = {}): Elem => ({
  id: 'car1', type: 'vehicle', vehicleType: 'car', x: 600, y: 400, width: 60, height: 110, rotation: 0, ...over,
});
const scenario = (over: Partial<Elem> = {}): Elem => ({
  id: 'sc1', type: 'scenario', scenarioType: 'carretera_recta', x: 600, y: 400, width: 420, height: 315, rotation: 0, ...over,
});

const frameFactor = (el: Elem) => (el.type === 'vehicle' ? 0.95 : 1);

/** Esquina del marco de selección en coordenadas lógicas del lienzo */
function cornerOf(el: Elem, corner: Corner) {
  const f = frameFactor(el);
  const [sx, sy] = SIGNS[corner];
  const lx = (sx * f * el.width) / 2;
  const ly = (sy * f * el.height) / 2;
  const c = Math.cos(el.rotation);
  const s = Math.sin(el.rotation);
  return { x: el.x + lx * c - ly * s, y: el.y + lx * s + ly * c };
}

/** Dirección unitaria (hacia fuera) de la diagonal de una esquina, en el lienzo */
function diagonalOf(el: Elem, corner: Corner) {
  const [sx, sy] = SIGNS[corner];
  const r = el.height / el.width;
  const len = Math.hypot(1, r);
  const lx = sx / len;
  const ly = (sy * r) / len;
  const c = Math.cos(el.rotation);
  const s = Math.sin(el.rotation);
  return { x: lx * c - ly * s, y: lx * s + ly * c };
}

/** Ancho esperado tras mover una esquina `d` px lógicos a lo largo de su diagonal */
const expectedWidth = (el: Elem, d: number) =>
  (frameFactor(el) * el.width * Math.hypot(1, el.height / el.width) + d) / (frameFactor(el) * Math.hypot(1, el.height / el.width));

async function metrics(page: Page) {
  return page.locator('.konva-stage').evaluate((el) => {
    const r = el.getBoundingClientRect();
    const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
    return { left: r.left, top: r.top, scale: m.a };
  });
}

async function toPage(page: Page, p: { x: number; y: number }) {
  const m = await metrics(page);
  return { x: m.left + p.x * m.scale, y: m.top + p.y * m.scale };
}

async function importElements(page: Page, elements: Elem[]) {
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByTitle('Importar croquis (.croquispr)').click(),
  ]);
  await chooser.setFiles({
    name: 'test.croquispr',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ version: 1, title: 'test', elements })),
  });
  await page.waitForTimeout(400);
}

async function saveElements(page: Page): Promise<Elem[]> {
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByTitle('Guardar croquis (.croquispr)').click()]);
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(chunk as Buffer);
  return JSON.parse(Buffer.concat(chunks).toString('utf-8')).elements as Elem[];
}

async function savedElement(page: Page, id: string): Promise<Elem> {
  const el = (await saveElements(page)).find((e) => e.id === id);
  if (!el) throw new Error(`Elemento ${id} no encontrado en el archivo guardado`);
  return el;
}

async function select(page: Page, el: Elem) {
  const p = await toPage(page, { x: el.x, y: el.y });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(150);
}

/** Arrastra con el ratón desde un punto lógico a otro punto lógico */
async function dragLogical(page: Page, from: { x: number; y: number }, to: { x: number; y: number }, release = true) {
  const a = await toPage(page, from);
  const b = await toPage(page, to);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 12 });
  if (release) await page.mouse.up();
  await page.waitForTimeout(150);
}

async function dragCorner(page: Page, el: Elem, corner: Corner, distance: number) {
  const from = cornerOf(el, corner);
  const d = diagonalOf(el, corner);
  await dragLogical(page, from, { x: from.x + d.x * distance, y: from.y + d.y * distance });
}

test.describe('Resize de vehículos y escenarios', () => {
  test.beforeEach(async ({ page }) => {
    // Sin File System Access API: guardar descarga el archivo e importar usa un <input type=file>
    await page.addInitScript(() => {
      delete (window as unknown as Record<string, unknown>).showSaveFilePicker;
      delete (window as unknown as Record<string, unknown>).showOpenFilePicker;
    });
    await page.goto('/');
    await page.waitForSelector('canvas', { state: 'visible', timeout: 10000 });
  });

  test('RS-01: las cuatro asas naranjas aparecen en las esquinas del marco', async ({ page }) => {
    const el = car({ rotation: 0.6 });
    await importElements(page, [el]);
    await select(page, el);

    const ui = page.locator('canvas').nth(1);
    for (const corner of Object.keys(SIGNS) as Corner[]) {
      const c = cornerOf(el, corner);
      const rgba = await ui.evaluate(
        (canvas: HTMLCanvasElement, p) => {
          const ratio = canvas.width / parseFloat(canvas.style.width);
          return Array.from(canvas.getContext('2d')!.getImageData(Math.round(p.x * ratio), Math.round(p.y * ratio), 1, 1).data);
        },
        c
      );
      expect(rgba.slice(0, 3), `asa ${corner}`).toEqual(ORANGE);
      expect(rgba[3]).toBe(255);
    }
  });

  for (const type of ['vehículo', 'escenario'] as const) {
    for (const corner of ['tl', 'tr', 'bl', 'br'] as Corner[]) {
      test(`RS-02: ${type}, esquina ${corner}: aumentar y reducir conserva proporción y esquina opuesta`, async ({ page }) => {
        const original = type === 'vehículo' ? car() : scenario();
        await importElements(page, [original]);
        await select(page, original);

        // Aumentar
        await dragCorner(page, original, corner, 40);
        const grown = await savedElement(page, original.id);
        expect(grown.width).toBeGreaterThan(original.width);
        expect(grown.width).toBeCloseTo(expectedWidth(original, 40), -0.5); // ±~1,5 px (precisión del ratón)
        expect(grown.height / grown.width).toBeCloseTo(original.height / original.width, 6);
        const fixedBefore = cornerOf(original, OPPOSITE[corner]);
        const fixedAfter = cornerOf(grown, OPPOSITE[corner]);
        expect(fixedAfter.x).toBeCloseTo(fixedBefore.x, 3);
        expect(fixedAfter.y).toBeCloseTo(fixedBefore.y, 3);

        // Reducir (el objeto sigue seleccionado y las asas en su nueva posición)
        await dragCorner(page, grown, corner, -30);
        const shrunk = await savedElement(page, original.id);
        expect(shrunk.width).toBeLessThan(grown.width);
        expect(shrunk.height / shrunk.width).toBeCloseTo(original.height / original.width, 6);
        const fixedAfter2 = cornerOf(shrunk, OPPOSITE[corner]);
        expect(fixedAfter2.x).toBeCloseTo(fixedBefore.x, 3);
        expect(fixedAfter2.y).toBeCloseTo(fixedBefore.y, 3);
      });
    }
  }

  test('RS-03: rotación arbitraria (0,6 rad): proporción y esquina opuesta fijas', async ({ page }) => {
    const original = car({ rotation: 0.6 });
    await importElements(page, [original]);
    await select(page, original);

    await dragCorner(page, original, 'tr', 50);
    const after = await savedElement(page, original.id);
    expect(after.rotation).toBeCloseTo(0.6, 6);
    expect(after.width).toBeGreaterThan(original.width);
    expect(after.height / after.width).toBeCloseTo(original.height / original.width, 6);
    const fixedBefore = cornerOf(original, 'bl');
    const fixedAfter = cornerOf(after, 'bl');
    expect(fixedAfter.x).toBeCloseTo(fixedBefore.x, 3);
    expect(fixedAfter.y).toBeCloseTo(fixedBefore.y, 3);
  });

  test('RS-04: límites mínimo y máximo del vehículo, sin bloqueos al volver del límite', async ({ page }) => {
    const original = car(); // mín 30, máx 240
    await importElements(page, [original]);
    await select(page, original);

    // Máximo: arrastrar muy lejos
    await dragCorner(page, original, 'br', 900);
    const max = await savedElement(page, original.id);
    expect(max.width).toBeCloseTo(240, 6);
    expect(max.height).toBeCloseTo(440, 6);

    // Mínimo: arrastrar la esquina muy dentro (pasando de largo la esquina opuesta)
    await dragCorner(page, max, 'br', -2000);
    const min = await savedElement(page, original.id);
    expect(min.width).toBeCloseTo(30, 6);
    expect(min.height).toBeCloseTo(55, 6);

    // Continuidad: pasarse del máximo y volver sin soltar sigue al puntero (sin saltos ni bloqueo)
    const start = cornerOf(min, 'br');
    const d = diagonalOf(min, 'br');
    const far = { x: start.x + d.x * 900, y: start.y + d.y * 900 };
    const target = { x: start.x + d.x * 60, y: start.y + d.y * 60 };
    const a = await toPage(page, start);
    const b = await toPage(page, far);
    const c = await toPage(page, target);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(b.x, b.y, { steps: 8 });
    await page.mouse.move(c.x, c.y, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(150);
    const back = await savedElement(page, original.id);
    expect(back.width).toBeGreaterThan(30);
    expect(back.width).toBeLessThan(240);
    expect(back.width).toBeCloseTo(expectedWidth(min, 60), -0.5);
  });

  test('RS-05: límite máximo del escenario (3x)', async ({ page }) => {
    const original = scenario({ x: 300, y: 250 });
    await importElements(page, [original]);
    await select(page, original);

    await dragCorner(page, original, 'br', 3000);
    const max = await savedElement(page, original.id);
    expect(max.width).toBeCloseTo(1260, 6);
    expect(max.height).toBeCloseTo(945, 6);

  });

  test('RS-05b: límite mínimo del escenario (0,25x) al arrastrar hasta la esquina fija', async ({ page }) => {
    const original = scenario();
    await importElements(page, [original]);
    await select(page, original);

    // Distancia de la esquina arrastrada a la esquina fija = diagonal del marco
    await dragCorner(page, original, 'br', -Math.hypot(original.width, original.height));
    const min = await savedElement(page, original.id);
    expect(min.width).toBeCloseTo(105, 6);
    expect(min.height).toBeCloseTo(78.75, 6);
    // Esquina opuesta (tl) fija incluso en el límite
    const fixedBefore = cornerOf(original, 'tl');
    const fixedAfter = cornerOf(min, 'tl');
    expect(fixedAfter.x).toBeCloseTo(fixedBefore.x, 3);
    expect(fixedAfter.y).toBeCloseTo(fixedBefore.y, 3);
  });

  test('RS-06: tras redimensionar se puede mover; el redimensionado sigue disponible', async ({ page }) => {
    const original = car();
    await importElements(page, [original]);
    await select(page, original);
    await dragCorner(page, original, 'br', 40);
    const resized = await savedElement(page, original.id);

    // Mover el cuerpo del vehículo
    await dragLogical(page, { x: resized.x, y: resized.y }, { x: resized.x + 80, y: resized.y + 40 });
    const moved = await savedElement(page, original.id);
    expect(moved.width).toBeCloseTo(resized.width, 6);
    expect(moved.height).toBeCloseTo(resized.height, 6);
    expect(moved.x).toBeGreaterThan(resized.x + 60);
    expect(moved.y).toBeGreaterThan(resized.y + 25);

    // Las asas acompañan al objeto: se puede volver a redimensionar sin reseleccionar
    await dragCorner(page, moved, 'tl', 20);
    const again = await savedElement(page, original.id);
    expect(again.width).toBeGreaterThan(moved.width);
  });

  test('RS-07: pulsar un asa no deselecciona; pulsar en el fondo sí', async ({ page }) => {
    const original = car();
    await importElements(page, [original]);
    await select(page, original);

    // Pulsar y soltar sobre un asa sin mover
    const h = await toPage(page, cornerOf(original, 'br'));
    await page.mouse.click(h.x, h.y);
    await page.waitForTimeout(150);
    await dragCorner(page, original, 'br', 25); // sigue seleccionado -> funciona
    expect((await savedElement(page, original.id)).width).toBeGreaterThan(original.width);

    // Pulsar en el fondo deselecciona: el mismo gesto ya no redimensiona
    const bg = await toPage(page, { x: 200, y: 700 });
    await page.mouse.click(bg.x, bg.y);
    await page.waitForTimeout(150);
    const before = await savedElement(page, original.id);
    await dragCorner(page, before, 'br', 25);
    const after = await savedElement(page, original.id);
    expect(after.width).toBeCloseTo(before.width, 6);
  });

  test('RS-08: Undo/Redo: un gesto = una entrada de historial', async ({ page }) => {
    const original = car();
    await importElements(page, [original]);
    await select(page, original);

    await dragCorner(page, original, 'br', 50);
    const resized = await savedElement(page, original.id);
    expect(resized.width).toBeGreaterThan(original.width);

    await page.getByRole('button', { name: 'Deshacer' }).click();
    const undone = await savedElement(page, original.id);
    expect(undone.width).toBeCloseTo(original.width, 6);
    expect(undone.x).toBeCloseTo(original.x, 6);
    expect(undone.y).toBeCloseTo(original.y, 6);

    await page.getByRole('button', { name: 'Rehacer' }).click();
    const redone = await savedElement(page, original.id);
    expect(redone.width).toBeCloseTo(resized.width, 6);
    expect(redone.x).toBeCloseTo(resized.x, 6);
    expect(redone.y).toBeCloseTo(resized.y, 6);
  });

  test('RS-09: Escape cancela el redimensionado en curso', async ({ page }) => {
    const original = car();
    await importElements(page, [original]);
    await select(page, original);

    const from = cornerOf(original, 'br');
    const to = { x: from.x + 60, y: from.y + 60 };
    const a = await toPage(page, from);
    const b = await toPage(page, to);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(b.x, b.y, { steps: 8 });
    await page.keyboard.press('Escape');
    await page.mouse.up();
    await page.waitForTimeout(150);

    const after = await savedElement(page, original.id);
    expect(after.width).toBeCloseTo(original.width, 6);
    expect(after.x).toBeCloseTo(original.x, 6);
  });

  test('RS-10: los botones de rotación siguen funcionando y bien situados tras redimensionar', async ({ page }) => {
    const original = car();
    await importElements(page, [original]);
    await select(page, original);
    await dragCorner(page, original, 'br', 60);
    const resized = await savedElement(page, original.id);

    // Botón horario: encima del marco, a la derecha del centro (BUTTON_SIZE 28, GAP 6, OFFSET 8)
    const btn = await toPage(page, {
      x: resized.x + 17,
      y: resized.y - 0.475 * resized.height - 14 - 8,
    });
    await page.mouse.click(btn.x, btn.y);
    await page.waitForTimeout(200);

    const rotated = await savedElement(page, original.id);
    expect(rotated.rotation).toBeCloseTo(Math.PI / 2, 6);
    expect(rotated.width).toBeCloseTo(resized.width, 6);
    expect(rotated.height).toBeCloseTo(resized.height, 6);

    // Y se puede seguir redimensionando con el objeto girado 90°
    await dragCorner(page, rotated, 'br', 30);
    const final = await savedElement(page, original.id);
    expect(final.width).toBeGreaterThan(rotated.width);
    const fixedBefore = cornerOf(rotated, 'tl');
    const fixedAfter = cornerOf(final, 'tl');
    expect(fixedAfter.x).toBeCloseTo(fixedBefore.x, 3);
    expect(fixedAfter.y).toBeCloseTo(fixedBefore.y, 3);
  });

  test('RS-11: persistencia: guardar, recargar e importar conserva x, y, width, height', async ({ page }) => {
    const original = car({ rotation: 0.6 });
    await importElements(page, [original]);
    await select(page, original);
    await dragCorner(page, original, 'bl', 45);
    const saved = await savedElement(page, original.id);
    expect(saved.width).toBeGreaterThan(original.width);

    await page.reload();
    await page.waitForSelector('canvas', { state: 'visible', timeout: 10000 });
    await importElements(page, [saved]);
    const reloaded = await savedElement(page, original.id);
    expect(reloaded).toEqual(saved);
  });

  // Botón de rotación (28 px, separación 6, desplazamiento 8) de un escenario sin girar (encima) o girado 90° (a la derecha)
  const scenarioButton = (el: Elem, which: 'cw' | 'ccw') => {
    const side = which === 'cw' ? 17 : -17;
    const half = 0.5 * el.height + 14 + 8;
    return Math.abs(el.rotation % Math.PI) < 1e-6 && Math.abs(el.rotation % (2 * Math.PI)) < 1e-6
      ? { x: el.x + side, y: el.y - half }
      : { x: el.x + half, y: el.y + side };
  };

  test('RS-12: los escenarios tienen botones de rotación 90° (horario y antihorario)', async ({ page }) => {
    const original = scenario();
    await importElements(page, [original]);
    await select(page, original);

    // Horario: encima del marco, a la derecha del centro
    const cw = await toPage(page, scenarioButton(original, 'cw'));
    await page.mouse.click(cw.x, cw.y);
    await page.waitForTimeout(200);
    const rotated = await savedElement(page, original.id);
    expect(rotated.rotation).toBeCloseTo(Math.PI / 2, 6);
    expect(rotated.width).toBeCloseTo(original.width, 6);
    expect(rotated.height).toBeCloseTo(original.height, 6);
    expect(rotated.x).toBeCloseTo(original.x, 6);
    expect(rotated.y).toBeCloseTo(original.y, 6);

    // Antihorario: ahora a la derecha del marco, encima del centro
    const ccw = await toPage(page, scenarioButton(rotated, 'ccw'));
    await page.mouse.click(ccw.x, ccw.y);
    await page.waitForTimeout(200);
    const back = await savedElement(page, original.id);
    expect(Math.cos(back.rotation)).toBeCloseTo(1, 6);
    expect(Math.sin(back.rotation)).toBeCloseTo(0, 6);
  });

  test('RS-13: los botones de rotación del escenario acompañan al objeto al redimensionarlo', async ({ page }) => {
    const original = scenario();
    await importElements(page, [original]);
    await select(page, original);
    await dragCorner(page, original, 'br', 80);
    const resized = await savedElement(page, original.id);
    expect(resized.width).toBeGreaterThan(original.width);

    const cw = await toPage(page, scenarioButton(resized, 'cw'));
    await page.mouse.click(cw.x, cw.y);
    await page.waitForTimeout(200);
    const rotated = await savedElement(page, original.id);
    expect(rotated.rotation).toBeCloseTo(Math.PI / 2, 6);
    expect(rotated.width).toBeCloseTo(resized.width, 6);
  });
});
