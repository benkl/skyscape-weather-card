// Geometry: every illustration element is a single, merged <path>.
//
// Clouds are the outline of a row of overlapping circles: the upper envelope
// is traced arc by arc between circle intersections and closed by a flat
// base, so the result is one clean silhouette instead of a stack of circles.

const r2 = (n) => Math.round(n * 100) / 100;

/** Upper intersection point of two overlapping circles. */
function upperIntersection(a, b) {
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  const d = Math.hypot(dx, dy);
  const l = (a.r * a.r - b.r * b.r + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, a.r * a.r - l * l));
  const mx = a.cx + (dx * l) / d;
  const my = a.cy + (dy * l) / d;
  const p1 = { x: mx + (h * dy) / d, y: my - (h * dx) / d };
  const p2 = { x: mx - (h * dy) / d, y: my + (h * dx) / d };
  return p1.y < p2.y ? p1 : p2;
}

/**
 * Single-path cloud from circles [cx, cy, r] ordered left to right.
 * The first and last circles must sit on the same baseline (cy + r).
 */
export function cloudPath(circles, x = 0, y = 0, scale = 1) {
  const c = circles.map(([cx, cy, r]) => ({ cx: x + cx * scale, cy: y + cy * scale, r: r * scale }));
  const angle = (circle, p) => Math.atan2(p.y - circle.cy, p.x - circle.cx);
  let current = { x: c[0].cx, y: c[0].cy + c[0].r };
  let d = `M${r2(current.x)} ${r2(current.y)}`;
  for (let i = 0; i < c.length; i++) {
    const target = i < c.length - 1 ? upperIntersection(c[i], c[i + 1]) : { x: c[i].cx, y: c[i].cy + c[i].r };
    const span = (((angle(c[i], target) - angle(c[i], current)) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    d += `A${r2(c[i].r)} ${r2(c[i].r)} 0 ${span > Math.PI ? 1 : 0} 1 ${r2(target.x)} ${r2(target.y)}`;
    current = target;
  }
  return `${d}Z`;
}

/** Cloud silhouettes in a 120×60 box with a flat base at y = 56. */
export const CLOUDS = {
  round: [
    [22, 42, 14],
    [46, 30, 20],
    [74, 34, 17],
    [98, 42, 14],
  ],
  tall: [
    [18, 45, 11],
    [40, 33, 17],
    [68, 27, 21],
    [98, 42, 14],
  ],
  long: [
    [14, 47, 9],
    [34, 38, 15],
    [58, 40, 13],
    [82, 35, 17],
    [104, 47, 9],
  ],
};

/**
 * Moon disc lit for a phase (0 new → 0.5 full → 1 new), as one path:
 * the bright limb is a half circle, the terminator a half ellipse.
 */
export function moonPath(cx, cy, r, phase, southern = false) {
  const k = Math.cos(2 * Math.PI * phase);
  const rx = Math.max(0.01, Math.abs(k) * r);
  let litRight = phase < 0.5;
  if (southern) litRight = !litRight;
  const outerSweep = litRight ? 1 : 0;
  const crescent = k > 0;
  const termSweep = litRight ? (crescent ? 0 : 1) : crescent ? 1 : 0;
  return `M${r2(cx)} ${r2(cy - r)}A${r2(r)} ${r2(r)} 0 0 ${outerSweep} ${r2(cx)} ${r2(cy + r)}A${r2(rx)} ${r2(r)} 0 0 ${termSweep} ${r2(cx)} ${r2(cy - r)}Z`;
}

/** Pine: triangle and trunk as one outline. */
export function pinePath(x, base, h) {
  const w = h * 0.3;
  const tw = Math.max(0.8, h * 0.05);
  const th = h * 0.16;
  return `M${r2(x)} ${r2(base - h)}L${r2(x + w)} ${r2(base - th)}H${r2(x + tw)}V${r2(base)}H${r2(x - tw)}V${r2(base - th)}H${r2(x - w)}Z`;
}

/** Broadleaf tree: round crown and trunk as one outline. */
export function roundTreePath(x, base, h) {
  const r = h * 0.34;
  const tw = Math.max(0.8, h * 0.05);
  const cy = base - h + r;
  const join = cy + Math.sqrt(r * r - tw * tw);
  return `M${r2(x - tw)} ${r2(base)}V${r2(join)}A${r2(r)} ${r2(r)} 0 1 1 ${r2(x + tw)} ${r2(join)}V${r2(base)}Z`;
}

/** House silhouette with pitched roof and chimney, one outline. */
export function housePath(x, base, w, h) {
  const wall = base - h * 0.55;
  const peakX = x + w / 2;
  const peakY = base - h;
  const slope = (px) => peakY + ((px - peakX) * (wall - peakY)) / (x + w - peakX);
  const c0 = x + w * 0.68;
  const c1 = x + w * 0.8;
  const top = peakY + h * 0.08;
  return `M${r2(x)} ${r2(base)}V${r2(wall)}L${r2(peakX)} ${r2(peakY)}L${r2(c0)} ${r2(slope(c0))}V${r2(top)}H${r2(c1)}V${r2(slope(c1))}L${r2(x + w)} ${r2(wall)}V${r2(base)}Z`;
}

/** Lightning bolt, one outline. */
export function boltPath(x, y, s = 1) {
  const p = [
    [0, 0],
    [-9, 26],
    [0, 26],
    [-10, 56],
    [13, 20],
    [3, 20],
    [11, 0],
  ];
  return `M${p.map(([px, py]) => `${r2(x + px * s)} ${r2(y + py * s)}`).join("L")}Z`;
}

/** Many small dots as subpaths of one path (stars, snow, hail). */
export function dotsPath(dots) {
  return dots
    .map(([x, y, r]) => `M${r2(x - r)} ${r2(y)}a${r2(r)} ${r2(r)} 0 1 0 ${r2(2 * r)} 0a${r2(r)} ${r2(r)} 0 1 0 ${r2(-2 * r)} 0`)
    .join("");
}

/** Short strokes as subpaths of one path (rain). */
export function strokesPath(strokes) {
  return strokes.map(([x, y, len, dx = 0]) => `M${r2(x)} ${r2(y)}l${r2(dx)} ${r2(len)}`).join("");
}

/**
 * Overcast cloud deck across the top of the scene: one path with a
 * scalloped lower edge.
 */
export function ceilingPath(rand, width = 400, depth = 26) {
  let d = `M${width + 20} -20V${depth}`;
  let x = width + 20;
  while (x > -20) {
    const w = 34 + rand() * 46;
    const nx = Math.max(-20, x - w);
    const dip = depth + rand() * 10 - 4;
    d += `A${r2((x - nx) / 2 + 4)} ${r2(dip * 0.55)} 0 0 1 ${r2(nx)} ${r2(dip)}`;
    x = nx;
  }
  return `${d}V-20Z`;
}
