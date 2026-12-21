export const strokeHitBySegment = (
  points: number[],
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  radius: number
): boolean => {
  if (points.length < 4) return false;

  // Segment p0-p1 bounding box
  const sMinX = Math.min(p0.x, p1.x) - radius;
  const sMaxX = Math.max(p0.x, p1.x) + radius;
  const sMinY = Math.min(p0.y, p1.y) - radius;
  const sMaxY = Math.max(p0.y, p1.y) + radius;

  // Polyline bounding box
  let pMinX = Infinity, pMaxX = -Infinity, pMinY = Infinity, pMaxY = -Infinity;
  for (let i = 0; i < points.length; i += 2) {
    const x = points[i];
    const y = points[i + 1];
    if (x < pMinX) pMinX = x;
    if (x > pMaxX) pMaxX = x;
    if (y < pMinY) pMinY = y;
    if (y > pMaxY) pMaxY = y;
  }

  // Quick rejection
  if (sMaxX < pMinX || sMinX > pMaxX || sMaxY < pMinY || sMinY > pMaxY) {
    return false;
  }

  const radiusSq = radius * radius;

  // Helper: distance squared between two line segments (p0-p1 and a-b)
  const distSqSegmentToSegment = (
    p0x: number, p0y: number, p1x: number, p1y: number,
    ax: number, ay: number, bx: number, by: number
  ): number => {
    // Standard segment-segment distance algorithm
    const ux = p1x - p0x;
    const uy = p1y - p0y;
    const vx = bx - ax;
    const vy = by - ay;
    const wx = p0x - ax;
    const wy = p0y - ay;
    const a = ux * ux + uy * uy;
    const b = ux * vx + uy * vy;
    const c = vx * vx + vy * vy;
    const d = ux * wx + uy * wy;
    const e = vx * wx + vy * wy;
    const D = a * c - b * b;
    let sc, sN, sD = D;
    let tc, tN, tD = D;

    if (D < 1e-6) {
      sN = 0.0;
      sD = 1.0;
      tN = e;
      tD = c;
    } else {
      sN = (b * e - c * d);
      tN = (a * e - b * d);
      if (sN < 0.0) {
        sN = 0.0;
        tN = e;
        tD = c;
      } else if (sN > sD) {
        sN = sD;
        tN = e + b;
        tD = c;
      }
    }

    if (tN < 0.0) {
      tN = 0.0;
      if (-d < 0.0) sN = 0.0;
      else if (-d > a) sN = sD;
      else {
        sN = -d;
        sD = a;
      }
    } else if (tN > tD) {
      tN = tD;
      if ((-d + b) < 0.0) sN = 0;
      else if ((-d + b) > a) sN = sD;
      else {
        sN = (-d + b);
        sD = a;
      }
    }

    sc = (Math.abs(sN) < 1e-6 ? 0.0 : sN / sD);
    tc = (Math.abs(tN) < 1e-6 ? 0.0 : tN / tD);

    const dPx = wx + (sc * ux) - (tc * vx);
    const dPy = wy + (sc * uy) - (tc * vy);

    return dPx * dPx + dPy * dPy;
  };

  // For each segment in the polyline
  for (let i = 0; i < points.length - 2; i += 2) {
    const ax = points[i];
    const ay = points[i + 1];
    const bx = points[i + 2];
    const by = points[i + 3];

    // Distance between eraser segment and stroke segment
    const d2 = distSqSegmentToSegment(p0.x, p0.y, p1.x, p1.y, ax, ay, bx, by);
    if (d2 <= radiusSq) return true;
  }

  return false;
};

// ---------------------------------------------------------------------------
// Redimensionado proporcional de vehículos y escenarios desde una esquina.
// Todo en coordenadas lógicas del lienzo. x,y = centro; rotation en radianes
// (positivo = sentido horario en pantalla, como Konva).
// ---------------------------------------------------------------------------

export type ResizeCorner = 'tl' | 'tr' | 'bl' | 'br';

export const RESIZE_CORNERS: ResizeCorner[] = ['tl', 'tr', 'bl', 'br'];

const CORNER_SIGNS: Record<ResizeCorner, { sx: 1 | -1; sy: 1 | -1 }> = {
  tl: { sx: -1, sy: -1 },
  tr: { sx: 1, sy: -1 },
  bl: { sx: -1, sy: 1 },
  br: { sx: 1, sy: 1 },
};

export const oppositeCorner = (corner: ResizeCorner): ResizeCorner =>
  ({ tl: 'br', tr: 'bl', bl: 'tr', br: 'tl' } as const)[corner];

export interface ResizeBox {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

const rotate = (px: number, py: number, rotation: number) => {
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);
  return { x: px * cos - py * sin, y: px * sin + py * cos };
};

/**
 * Posición (en el lienzo) de una esquina del marco de selección.
 * frameFactor es la fracción del tamaño que ocupa el marco (0,95 en vehículos, 1 en escenarios).
 */
export const getFrameCorner = (box: ResizeBox, corner: ResizeCorner, frameFactor: number) => {
  const { sx, sy } = CORNER_SIGNS[corner];
  const offset = rotate((sx * frameFactor * box.width) / 2, (sy * frameFactor * box.height) / 2, box.rotation);
  return { x: box.x + offset.x, y: box.y + offset.y };
};

/**
 * Calcula la caja resultante de arrastrar `corner` hasta `pointer`.
 * - La esquina opuesta permanece fija.
 * - Se conserva la proporción alto/ancho de `box`.
 * - El ancho se limita a [minWidth, maxWidth] proyectando sobre la diagonal,
 *   por lo que el resultado es continuo (sin saltos ni bloqueos en los límites).
 */
export const computeCornerResize = (
  box: ResizeBox,
  corner: ResizeCorner,
  pointer: { x: number; y: number },
  frameFactor: number,
  minWidth: number,
  maxWidth: number
): ResizeBox => {
  const { sx, sy } = CORNER_SIGNS[corner];
  const ratio = box.height / box.width;
  const anchor = getFrameCorner(box, oppositeCorner(corner), frameFactor);

  // Vector ancla -> puntero, expresado en los ejes locales del objeto
  const v = rotate(pointer.x - anchor.x, pointer.y - anchor.y, -box.rotation);
  // Dirección de la diagonal (por unidad de ancho del objeto)
  const ax = sx * frameFactor;
  const ay = sy * frameFactor * ratio;
  const projected = (v.x * ax + v.y * ay) / (ax * ax + ay * ay);

  const width = Math.min(maxWidth, Math.max(minWidth, projected));
  const height = width * ratio;

  const centerOffset = rotate((sx * frameFactor * width) / 2, (sy * frameFactor * height) / 2, box.rotation);
  return {
    x: anchor.x + centerOffset.x,
    y: anchor.y + centerOffset.y,
    width,
    height,
    rotation: box.rotation,
  };
};

/** Tamaño de las asas: 11 px lógicos, más pequeñas si el marco es muy pequeño. */
export const getHandleSize = (frameWidth: number, frameHeight: number): number =>
  Math.max(5, Math.min(11, Math.min(frameWidth, frameHeight) / 3));
