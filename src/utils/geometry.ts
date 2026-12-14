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
