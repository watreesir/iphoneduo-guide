export type ScreenPoint = { readonly x: number; readonly y: number };
export type ScreenCorners = readonly [
  ScreenPoint,
  ScreenPoint,
  ScreenPoint,
  ScreenPoint,
];

// Relative to the projected span, reject effectively edge-on screens.
const EPSILON = 1e-10;

/**
 * Map a DOM rectangle to pixel corners ordered TL, TR, BR, BL.
 * Place the element at the target coordinate origin with transform-origin: 0 0.
 * Both windings are valid; folded, concave or degenerate quads are not.
 */
export function screenProjectionMatrix(
  corners: ScreenCorners,
  width: number,
  height: number
): string | null {
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0 ||
    corners.some(({ x, y }) => !Number.isFinite(x) || !Number.isFinite(y))
  ) {
    return null;
  }

  const origin = corners[0];
  const offsets = corners.map(({ x, y }) => ({
    x: x - origin.x,
    y: y - origin.y,
  }));
  const span = Math.max(
    ...offsets.flatMap(({ x, y }) => [Math.abs(x), Math.abs(y)])
  );
  if (!Number.isFinite(span) || span === 0) return null;
  const points = offsets.map(({ x, y }) => ({ x: x / span, y: y / span }));

  // A visible planar rectangle must project to a strictly convex quadrilateral.
  let winding = 0;
  for (let i = 0; i < 4; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % 4];
    const c = points[(i + 2) % 4];
    const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    if (Math.abs(cross) <= EPSILON) return null;
    if (winding && Math.sign(cross) !== winding) return null;
    winding = Math.sign(cross);
  }

  const [, topRight, bottomRight, bottomLeft] = points;
  const dx1 = topRight.x - bottomRight.x;
  const dy1 = topRight.y - bottomRight.y;
  const dx2 = bottomLeft.x - bottomRight.x;
  const dy2 = bottomLeft.y - bottomRight.y;
  const dx3 = bottomRight.x - topRight.x - bottomLeft.x;
  const dy3 = bottomRight.y - topRight.y - bottomLeft.y;
  const determinant = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(determinant) <= EPSILON) return null;

  // Unit-square homography: (a*u + b*v + c) / (g*u + h*v + 1).
  const g = (dx3 * dy2 - dx2 * dy3) / determinant;
  const h = (dx1 * dy3 - dx3 * dy1) / determinant;
  if (Math.min(1 + g, 1 + h, 1 + g + h) <= EPSILON) return null;
  const a = span * topRight.x * (1 + g) + origin.x * g;
  const b = span * bottomLeft.x * (1 + h) + origin.x * h;
  const d = span * topRight.y * (1 + g) + origin.y * g;
  const e = span * bottomLeft.y * (1 + h) + origin.y * h;

  // CSS uses column-major order; its fourth row carries the perspective divide.
  const matrix = [
    a / width,
    d / width,
    0,
    g / width,
    b / height,
    e / height,
    0,
    h / height,
    0,
    0,
    1,
    0,
    origin.x,
    origin.y,
    0,
    1,
  ];
  return matrix.every(Number.isFinite) ? `matrix3d(${matrix.join(',')})` : null;
}
