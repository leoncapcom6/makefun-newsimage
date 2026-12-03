// Pictogram scenes for each story panel: flat shapes drawn with the canvas
// primitives. Every scene is a pure function of its box — no clocks, no
// randomness except a fixed-seed generator for stars, so renders are
// byte-for-byte reproducible.

import { Canvas, rgb, type RGB } from './draw.ts';
import { drawText } from './font.ts';

type Box = { x: number; y: number; w: number; h: number };

/** Deterministic pseudo-randoms in [0,1) from a fixed seed. */
function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function ellipsePts(cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = Math.PI * 2, n = 40): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= n; i++) {
    const t = a0 + ((a1 - a0) * i) / n;
    pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]);
  }
  return pts;
}

function stars(cv: Canvas, b: Box, count: number, seed: number, c: RGB): void {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const sx = b.x + r() * b.w;
    const sy = b.y + r() * b.h;
    const rad = 0.8 + r() * 1.6;
    cv.circle(sx, sy, rad, c, 0.5 + r() * 0.5);
  }
}

// ---- Kyiv: drone swarm over the historic centre -----------------------------

export function sceneKyiv(cv: Canvas, b: Box): void {
  // dusk sky in bands
  const bands = [rgb(24, 32, 64), rgb(38, 44, 84), rgb(64, 56, 96), rgb(112, 66, 84)];
  bands.forEach((c, i) => cv.rect(b.x, b.y + (b.h * i) / bands.length, b.w, b.h / bands.length + 1, c));
  const base = b.y + b.h;
  const sil = rgb(10, 10, 18);
  // skyline: blocks, a church dome, towers
  const blocks: Array<[number, number, number]> = [
    [0.0, 0.34, 0.10], [0.09, 0.26, 0.09], [0.17, 0.40, 0.12], [0.28, 0.30, 0.08],
    [0.44, 0.38, 0.11], [0.54, 0.27, 0.09], [0.62, 0.43, 0.13], [0.74, 0.31, 0.09], [0.82, 0.37, 0.10], [0.91, 0.29, 0.09],
  ];
  for (const [fx, fh, fw] of blocks)
    cv.rect(b.x + fx * b.w, base - fh * b.h, fw * b.w, fh * b.h, sil);
  // golden dome
  const dx = b.x + 0.335 * b.w;
  const dy = base - 0.40 * b.h;
  cv.poly(ellipsePts(dx, dy, 0.045 * b.w, 0.075 * b.h, Math.PI, 0), rgb(232, 176, 64));
  cv.rect(dx - 1.5, dy - 0.10 * b.h, 3, 0.035 * b.h, rgb(232, 176, 64));
  // lit windows
  const r = rng(7);
  for (let i = 0; i < 26; i++) {
    const wx = b.x + (0.02 + r() * 0.94) * b.w;
    const wy = base - (0.04 + r() * 0.30) * b.h;
    cv.rect(wx, wy, 2.4, 3.2, rgb(255, 196, 92), 0.85);
  }
  // German flag on the embassy block (centre-right)
  const fx = b.x + 0.685 * b.w;
  const fy = base - 0.43 * b.h;
  cv.seg(fx, fy, fx, fy - 0.16 * b.h, 2.4, rgb(220, 220, 220));
  const fw = 0.085 * b.w;
  const fh = 0.052 * b.h;
  cv.rect(fx, fy - 0.16 * b.h, fw, fh / 3, rgb(20, 20, 20));
  cv.rect(fx, fy - 0.16 * b.h + fh / 3, fw, fh / 3, rgb(206, 32, 44));
  cv.rect(fx, fy - 0.16 * b.h + (2 * fh) / 3, fw, fh / 3 + 1, rgb(240, 196, 0));
  // smoke plumes
  for (const [px, sc] of [[0.22, 1], [0.58, 0.8]] as Array<[number, number]>) {
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      cv.circle(
        b.x + (px + t * 0.10) * b.w,
        base - (0.36 + t * 0.34) * b.h,
        (0.018 + t * 0.045) * b.w * sc,
        rgb(168, 164, 172),
        0.35,
      );
    }
  }
  // fires at the bases
  for (const px of [0.22, 0.58, 0.80]) {
    cv.circle(b.x + px * b.w, base - 0.015 * b.h, 0.030 * b.w, rgb(255, 110, 30), 0.55);
    cv.circle(b.x + px * b.w, base - 0.010 * b.h, 0.017 * b.w, rgb(255, 178, 44), 0.8);
  }
  // drones: dark X shapes with a body
  for (const [px, py, s] of [[0.16, 0.16, 1], [0.47, 0.10, 0.8], [0.78, 0.20, 1.15]] as Array<[number, number, number]>) {
    const cx = b.x + px * b.w;
    const cy = b.y + py * b.h;
    const arm = 0.045 * b.w * s;
    cv.seg(cx - arm, cy - arm * 0.55, cx + arm, cy + arm * 0.55, 3.4, rgb(8, 8, 12));
    cv.seg(cx - arm, cy + arm * 0.55, cx + arm, cy - arm * 0.55, 3.4, rgb(8, 8, 12));
    cv.circle(cx, cy, arm * 0.30, rgb(8, 8, 12));
    cv.circle(cx, cy + arm * 0.42, arm * 0.13, rgb(255, 72, 48));
  }
}

// ---- Beijing: two flags and the armoured train ------------------------------

export function sceneBeijing(cv: Canvas, b: Box): void {
  cv.rect(b.x, b.y, b.w, b.h, rgb(196, 222, 240));
  cv.rect(b.x, b.y + b.h * 0.78, b.w, b.h * 0.22, rgb(120, 128, 138));
  const pole = rgb(70, 74, 82);
  // China flag
  const f1x = b.x + 0.16 * b.w;
  const f1y = b.y + 0.10 * b.h;
  cv.seg(f1x, f1y, f1x, b.y + 0.78 * b.h, 3.4, pole);
  cv.rect(f1x, f1y, 0.30 * b.w, 0.30 * b.h, rgb(222, 41, 16));
  cv.circle(f1x + 0.055 * b.w, f1y + 0.055 * b.h, 4.6, rgb(255, 222, 0));
  for (const [ox, oy] of [[0.115, 0.028], [0.128, 0.075], [0.128, 0.122], [0.112, 0.165]] as Array<[number, number]>)
    cv.circle(f1x + ox * b.w, f1y + oy * b.h, 2.1, rgb(255, 222, 0));
  // North Korea flag (simplified: white, red band, blue stripes, red star)
  const f2x = b.x + 0.56 * b.w;
  const f2y = b.y + 0.10 * b.h;
  cv.seg(f2x, f2y, f2x, b.y + 0.78 * b.h, 3.4, pole);
  cv.rect(f2x, f2y, 0.30 * b.w, 0.30 * b.h, rgb(244, 244, 244));
  cv.rect(f2x, f2y, 0.30 * b.w, 0.045 * b.h, rgb(2, 79, 158));
  cv.rect(f2x, f2y + 0.255 * b.h, 0.30 * b.w, 0.045 * b.h, rgb(2, 79, 158));
  cv.rect(f2x, f2y + 0.095 * b.h, 0.30 * b.w, 0.11 * b.h, rgb(237, 28, 39));
  cv.circle(f2x + 0.075 * b.w, f2y + 0.15 * b.h, 5.2, rgb(255, 255, 255));
  cv.circle(f2x + 0.075 * b.w, f2y + 0.15 * b.h, 3.4, rgb(237, 28, 39));
  // armoured train along the bottom
  const ty = b.y + 0.60 * b.h;
  const th = 0.17 * b.h;
  cv.poly(
    [
      [b.x + 0.06 * b.w, ty + th],
      [b.x + 0.06 * b.w, ty + 0.02 * b.h],
      [b.x + 0.80 * b.w, ty + 0.02 * b.h],
      [b.x + 0.94 * b.w, ty + 0.08 * b.h],
      [b.x + 0.94 * b.w, ty + th],
    ],
    rgb(38, 84, 62),
  );
  cv.rect(b.x + 0.06 * b.w, ty + 0.055 * b.h, 0.88 * b.w, 0.016 * b.h, rgb(214, 178, 92));
  for (let i = 0; i < 9; i++)
    cv.rect(b.x + (0.10 + i * 0.088) * b.w, ty + 0.085 * b.h, 0.052 * b.w, 0.045 * b.h, rgb(206, 228, 240));
  for (const wx of [0.16, 0.38, 0.60, 0.82])
    cv.circle(b.x + wx * b.w, ty + th + 0.012 * b.h, 0.020 * b.w, rgb(24, 24, 28));
  cv.seg(b.x + 0.02 * b.w, ty + th + 0.032 * b.h, b.x + 0.98 * b.w, ty + th + 0.032 * b.h, 3, rgb(52, 54, 60));
}

// ---- UN: globe and olive branches on UN blue --------------------------------

export function sceneUN(cv: Canvas, b: Box): void {
  cv.rect(b.x, b.y, b.w, b.h, rgb(0, 91, 159));
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h * 0.46;
  const R = Math.min(b.w, b.h) * 0.30;
  const white = rgb(240, 246, 252);
  cv.line(ellipsePts(cx, cy, R, R), 3.4, white);
  cv.line(ellipsePts(cx, cy, R * 0.45, R), 2.2, white);
  cv.line(ellipsePts(cx, cy, R * 0.82, R), 2.2, white);
  for (const fy of [-0.55, 0, 0.55]) {
    const ry = cy + fy * R;
    const half = Math.sqrt(Math.max(0, R * R - (fy * R) * (fy * R)));
    cv.seg(cx - half, ry, cx + half, ry, 2.2, white);
  }
  cv.seg(cx, cy - R, cx, cy + R, 2.2, white);
  // olive branches: two arcs with leaves
  for (const side of [-1, 1]) {
    const pts = ellipsePts(cx, cy + R * 0.28, R * 1.18, R * 1.05, Math.PI * (side < 0 ? 0.62 : 0.38), Math.PI * (side < 0 ? 0.98 : 0.02), 22);
    const arc = side < 0 ? pts : pts.reverse();
    cv.line(arc, 2.6, white);
    for (let i = 3; i < arc.length - 2; i += 4) {
      const [lx, ly] = arc[i]!;
      cv.circle(lx + side * 3.5, ly - 2.5, 3.6, white);
    }
  }
  // report document at the foot
  const dw = b.w * 0.30;
  const dh = b.h * 0.20;
  const dx0 = cx - dw / 2;
  const dy0 = b.y + b.h * 0.76;
  cv.rect(dx0, dy0, dw, dh, rgb(246, 248, 250));
  for (let i = 0; i < 3; i++)
    cv.rect(dx0 + dw * 0.12, dy0 + dh * (0.22 + i * 0.24), dw * (i === 2 ? 0.5 : 0.76), 2.6, rgb(90, 110, 130));
}

// ---- Australia heatwave ------------------------------------------------------

const AUSTRALIA: Array<[number, number]> = [
  [34, 14], [38, 6], [42, 2], [45, 10], [50, 16], [58, 8], [68, 10], [78, 8], [88, 12], [93, 18],
  [90, 28], [95, 38], [89, 46], [91, 56], [83, 62], [74, 69], [63, 66], [55, 71], [46, 75], [36, 69],
  [27, 72], [18, 64], [10, 54], [13, 42], [6, 32], [12, 22], [20, 20], [27, 24],
];

export function sceneHeat(cv: Canvas, b: Box): void {
  const bands = [rgb(255, 176, 66), rgb(255, 138, 42), rgb(244, 96, 30), rgb(214, 48, 32)];
  bands.forEach((c, i) => cv.rect(b.x, b.y + (b.h * i) / bands.length, b.w, b.h / bands.length + 1, c));
  // sun with triangular rays, top right
  const sx = b.x + 0.80 * b.w;
  const sy = b.y + 0.24 * b.h;
  const sr = 0.115 * b.w;
  for (let i = 0; i < 8; i++) {
    const t = (i / 8) * Math.PI * 2 + 0.2;
    const x1 = sx + Math.cos(t) * sr * 1.25;
    const y1 = sy + Math.sin(t) * sr * 1.25;
    const x2 = sx + Math.cos(t) * sr * 1.85;
    const y2 = sy + Math.sin(t) * sr * 1.85;
    const px = Math.cos(t + Math.PI / 2) * sr * 0.30;
    const py = Math.sin(t + Math.PI / 2) * sr * 0.30;
    cv.poly([[x2, y2], [x1 + px, y1 + py], [x1 - px, y1 - py]], rgb(255, 214, 64));
  }
  cv.circle(sx, sy, sr, rgb(255, 224, 92));
  cv.circle(sx, sy, sr * 0.72, rgb(255, 236, 150));
  // Australia silhouette, lower left
  const ax = b.x + 0.05 * b.w;
  const ay = b.y + 0.14 * b.h;
  const aw = 0.56 * b.w;
  const ah = 0.78 * b.h;
  const pts: Array<[number, number]> = AUSTRALIA.map(([px, py]) => [ax + (px / 100) * aw, ay + (py / 80) * ah]);
  cv.poly(pts, rgb(122, 26, 22));
  cv.poly(
    [
      [ax + 0.76 * aw, ay + 0.97 * ah],
      [ax + 0.85 * aw, ay + 0.96 * ah],
      [ax + 0.83 * aw, ay + 1.03 * ah],
      [ax + 0.77 * aw, ay + 1.02 * ah],
    ],
    rgb(122, 26, 22),
  );
  // thermometer, right side
  const tx = b.x + 0.90 * b.w;
  const tTop = b.y + 0.42 * b.h;
  const tBot = b.y + 0.86 * b.h;
  cv.line([[tx, tTop], [tx, tBot]], 13, rgb(250, 250, 250));
  cv.circle(tx, tBot, 13, rgb(250, 250, 250));
  cv.line([[tx, tTop + 6], [tx, tBot]], 7.5, rgb(214, 32, 24));
  cv.circle(tx, tBot, 8.5, rgb(214, 32, 24));
  for (let i = 0; i < 4; i++)
    cv.seg(tx + 10, tTop + 8 + i * ((tBot - tTop - 14) / 3), tx + 17, tTop + 8 + i * ((tBot - tTop - 14) / 3), 2.4, rgb(250, 250, 250));
}

// ---- Europa Clipper Earth flyby ----------------------------------------------

export function sceneClipper(cv: Canvas, b: Box): void {
  cv.rect(b.x, b.y, b.w, b.h, rgb(6, 10, 26));
  stars(cv, b, 46, 1234, rgb(230, 238, 255));
  // Earth, lower left
  const ex = b.x + 0.27 * b.w;
  const ey = b.y + 0.70 * b.h;
  const er = 0.235 * b.w;
  cv.circle(ex, ey, er, rgb(38, 96, 196));
  cv.circle(ex - er * 0.30, ey - er * 0.28, er * 0.42, rgb(52, 148, 92));
  cv.circle(ex + er * 0.34, ey + er * 0.18, er * 0.34, rgb(52, 148, 92));
  cv.circle(ex + er * 0.05, ey + er * 0.52, er * 0.26, rgb(52, 148, 92));
  cv.circle(ex - er * 0.08, ey - er * 0.78, er * 0.30, rgb(238, 246, 252));
  cv.circle(ex, ey, er, rgb(120, 180, 255), 0.16);
  // dashed trajectory arcing away to the upper right
  const traj: Array<[number, number]> = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    traj.push([ex + er * 0.7 + t * b.w * 0.62, ey - er * 0.75 - Math.sin(t * 2.4) * b.h * 0.30 - t * b.h * 0.18]);
  }
  cv.dashed(traj, 3.2, rgb(255, 196, 64), 10, 8);
  // the spacecraft at the arc's end: bus + two vast solar wings
  const cx = b.x + 0.80 * b.w;
  const cy = b.y + 0.26 * b.h;
  const wing = rgb(24, 42, 110);
  const grid = rgb(72, 104, 190);
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.035 * b.w;
    const x1 = cx + s * 0.185 * b.w;
    cv.poly(
      [
        [x0, cy - 0.055 * b.h],
        [x1, cy - 0.085 * b.h],
        [x1, cy + 0.085 * b.h],
        [x0, cy + 0.055 * b.h],
      ],
      wing,
    );
    for (let i = 1; i < 4; i++) {
      const gx = cx + s * (0.035 + i * 0.0375) * b.w;
      cv.seg(gx, cy - 0.075 * b.h, gx, cy + 0.075 * b.h, 1.6, grid);
    }
  }
  cv.rect(cx - 0.030 * b.w, cy - 0.052 * b.h, 0.060 * b.w, 0.104 * b.h, rgb(198, 204, 214));
  cv.circle(cx, cy - 0.085 * b.h, 0.020 * b.w, rgb(226, 232, 240));
  // Jupiter hint, far right edge
  cv.circle(b.x + 0.965 * b.w, b.y + 0.10 * b.h, 0.045 * b.w, rgb(206, 164, 116));
  cv.seg(b.x + 0.925 * b.w, b.y + 0.115 * b.h, b.x + 1.0 * b.w, b.y + 0.10 * b.h, 3, rgb(178, 132, 88));
}

// ---- Orbital weapon test ------------------------------------------------------

export function sceneSatWeapon(cv: Canvas, b: Box): void {
  cv.rect(b.x, b.y, b.w, b.h, rgb(8, 10, 22));
  stars(cv, b, 38, 777, rgb(220, 230, 250));
  const cx = b.x + 0.44 * b.w;
  const cy = b.y + 0.54 * b.h;
  // orbit ellipse
  cv.line(ellipsePts(cx, cy, 0.40 * b.w, 0.30 * b.h), 2.2, rgb(96, 120, 168), 0.8);
  // Earth sliver at the bottom
  cv.circle(b.x + 0.5 * b.w, b.y + 1.5 * b.h, 0.58 * b.w, rgb(30, 74, 150));
  cv.circle(b.x + 0.5 * b.w, b.y + 1.5 * b.h, 0.58 * b.w, rgb(110, 170, 255), 0.14);
  // hunter satellite, centre
  cv.rect(cx - 0.045 * b.w, cy - 0.055 * b.h, 0.09 * b.w, 0.11 * b.h, rgb(196, 202, 212));
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.055 * b.w;
    const x1 = cx + s * 0.155 * b.w;
    cv.rect(Math.min(x0, x1), cy - 0.042 * b.h, Math.abs(x1 - x0), 0.084 * b.h, rgb(30, 54, 130));
    for (let i = 1; i < 3; i++)
      cv.seg(Math.min(x0, x1) + (Math.abs(x1 - x0) * i) / 3, cy - 0.042 * b.h, Math.min(x0, x1) + (Math.abs(x1 - x0) * i) / 3, cy + 0.042 * b.h, 1.5, rgb(90, 120, 200));
  }
  // target satellite, upper right of the orbit
  const tx = b.x + 0.80 * b.w;
  const ty = b.y + 0.235 * b.h;
  cv.rect(tx - 0.026 * b.w, ty - 0.032 * b.h, 0.052 * b.w, 0.064 * b.h, rgb(168, 174, 186));
  cv.rect(tx - 0.085 * b.w, ty - 0.024 * b.h, 0.05 * b.w, 0.048 * b.h, rgb(30, 54, 130));
  cv.rect(tx + 0.035 * b.w, ty - 0.024 * b.h, 0.05 * b.w, 0.048 * b.h, rgb(30, 54, 130));
  // incoming kinetic streak
  cv.seg(b.x + 0.985 * b.w, b.y + 0.015 * b.h, tx + 0.035 * b.w, ty - 0.01 * b.h, 7, rgb(255, 92, 40), 0.35);
  cv.seg(b.x + 0.985 * b.w, b.y + 0.015 * b.h, tx + 0.035 * b.w, ty - 0.01 * b.h, 3.2, rgb(255, 150, 60));
  // burst at the target
  for (let i = 0; i < 8; i++) {
    const t = (i / 8) * Math.PI * 2 + 0.4;
    cv.seg(
      tx + Math.cos(t) * 0.045 * b.w,
      ty + Math.sin(t) * 0.045 * b.h,
      tx + Math.cos(t) * 0.075 * b.w,
      ty + Math.sin(t) * 0.075 * b.h,
      2.6,
      rgb(255, 196, 80),
    );
  }
}

// ---- India's parliament --------------------------------------------------------

export function sceneParliament(cv: Canvas, b: Box): void {
  cv.rect(b.x, b.y, b.w, b.h, rgb(214, 228, 240));
  cv.rect(b.x, b.y + b.h * 0.82, b.w, b.h * 0.18, rgb(148, 132, 108));
  const stone = rgb(196, 178, 150);
  const dark = rgb(120, 104, 82);
  const cx = b.x + b.w / 2;
  const baseY = b.y + 0.82 * b.h;
  // steps and base
  cv.rect(cx - 0.40 * b.w, baseY - 0.05 * b.h, 0.80 * b.w, 0.05 * b.h, dark);
  cv.rect(cx - 0.36 * b.w, baseY - 0.34 * b.h, 0.72 * b.w, 0.29 * b.h, stone);
  // colonnade
  for (let i = 0; i < 11; i++) {
    const px = cx - 0.33 * b.w + i * 0.066 * b.w;
    cv.rect(px, baseY - 0.325 * b.h, 0.020 * b.w, 0.26 * b.h, rgb(240, 234, 220));
  }
  cv.rect(cx - 0.36 * b.w, baseY - 0.345 * b.h, 0.72 * b.w, 0.028 * b.h, dark);
  // dome
  cv.poly(ellipsePts(cx, baseY - 0.345 * b.h, 0.17 * b.w, 0.20 * b.h, Math.PI, 0, 30), rgb(178, 158, 128));
  cv.rect(cx - 0.012 * b.w, baseY - 0.575 * b.h, 0.024 * b.w, 0.035 * b.h, dark);
  // flag of India above the dome
  const fy = baseY - 0.665 * b.h;
  cv.seg(cx, fy, cx, baseY - 0.545 * b.h, 2.6, dark);
  const fw = 0.105 * b.w;
  const fh = 0.062 * b.h;
  cv.rect(cx, fy, fw, fh / 3, rgb(247, 148, 30));
  cv.rect(cx, fy + fh / 3, fw, fh / 3, rgb(250, 250, 250));
  cv.rect(cx, fy + (2 * fh) / 3, fw, fh / 3 + 1, rgb(19, 136, 8));
  cv.circle(cx + fw / 2, fy + fh / 2, 2.6, rgb(0, 0, 128));
  // crowd dots on the steps
  const r = rng(42);
  for (let i = 0; i < 16; i++)
    cv.circle(cx - 0.36 * b.w + r() * 0.72 * b.w, baseY - 0.028 * b.h + r() * 0.02 * b.h, 2.6, rgb(60, 54, 48));
}

// ---- World map for the "WHERE IT HAPPENED" panel -----------------------------
// Coarse continent outlines as [lon, lat] polygons, drawn equirectangular.
// Stylised on purpose — pins carry the information, the land is a backdrop.

const LAND: Array<Array<[number, number]>> = [
  // North America (with Central America)
  [[-165, 68], [-150, 70], [-135, 69], [-125, 71], [-112, 72], [-100, 74], [-92, 77], [-86, 71], [-82, 66], [-90, 60], [-93, 57], [-86, 55], [-80, 50], [-76, 44], [-70, 42], [-66, 45], [-60, 46], [-65, 41], [-71, 37], [-75, 33], [-79, 29], [-81, 25], [-82, 21], [-86, 16], [-90, 14], [-95, 16], [-97, 19], [-102, 21], [-106, 24], [-110, 27], [-114, 31], [-120, 35], [-123, 41], [-126, 47], [-132, 53], [-140, 59], [-153, 60], [-162, 63]],
  // Greenland
  [[-46, 60], [-32, 68], [-22, 70], [-20, 76], [-30, 80], [-52, 78], [-56, 71], [-52, 63]],
  // South America
  [[-78, 8], [-72, 12], [-64, 10], [-55, 6], [-50, 0], [-44, -3], [-35, -8], [-38, -14], [-40, -20], [-46, -26], [-52, -32], [-58, -38], [-62, -42], [-65, -47], [-67, -52], [-70, -54], [-73, -50], [-73, -43], [-73, -37], [-72, -29], [-70, -21], [-70, -18], [-75, -15], [-79, -8], [-80, -4], [-78, 2]],
  // Africa
  [[-6, 35], [0, 36], [10, 37], [20, 32], [30, 31], [33, 27], [36, 22], [39, 17], [42, 12], [48, 11], [51, 10], [47, 3], [41, -3], [40, -11], [38, -19], [35, -25], [31, -29], [25, -34], [19, -35], [17, -31], [15, -26], [13, -17], [12, -9], [9, -2], [7, 3], [0, 5], [-8, 5], [-13, 8], [-16, 12], [-17, 17], [-16, 22], [-14, 28], [-10, 31]],
  // Eurasia (Europe + Asia in one landmass, India and SE Asia as bumps)
  [[-9, 37], [-9, 43], [-2, 48], [0, 51], [4, 54], [6, 58], [10, 59], [18, 60], [21, 62], [25, 66], [33, 69], [45, 68], [60, 69], [75, 72], [90, 75], [105, 77], [120, 73], [135, 72], [150, 70], [162, 68], [175, 66], [178, 65], [170, 60], [161, 57], [155, 51], [142, 50], [140, 40], [135, 35], [128, 33], [122, 30], [120, 24], [114, 22], [108, 17], [106, 9], [103, 5], [100, 8], [97, 15], [93, 17], [89, 22], [86, 20], [81, 15], [78, 9], [76, 12], [73, 18], [69, 22], [66, 25], [60, 25], [55, 26], [50, 29], [48, 30], [43, 34], [39, 37], [36, 36], [33, 36], [30, 36], [27, 37], [26, 40], [23, 36], [19, 40], [15, 40], [13, 43], [9, 44], [6, 43], [3, 42], [0, 38]],
  // Britain
  [[-5, 50], [-3, 53], [-4, 56], [-6, 58], [-4, 58], [-2, 56], [-1, 53], [-2, 51]],
  // Japan
  [[130, 31], [133, 34], [137, 35], [140, 36], [141, 40], [142, 44], [140, 45], [138, 38], [135, 34], [131, 32]],
  // Indonesia (three coarse blobs)
  [[95, 5], [100, 1], [104, -2], [102, -4], [97, 1]],
  [[106, -6], [112, -6], [118, -7], [119, -9], [110, -8], [106, -8]],
  [[120, -2], [128, -2], [136, -3], [144, -4], [141, -1], [130, 0], [122, 0]],
  // Australia
  [[113, -22], [114, -29], [116, -34], [119, -35], [125, -33], [130, -32], [133, -32], [136, -35], [139, -37], [141, -39], [146, -39], [150, -37], [153, -31], [153, -26], [151, -21], [146, -19], [142, -15], [142, -11], [137, -12], [136, -15], [135, -12], [132, -11], [129, -14], [125, -15], [121, -18], [117, -20]],
  // New Zealand
  [[173, -35], [176, -38], [174, -41], [171, -43], [168, -46], [167, -44], [170, -41], [172, -37]],
];

export function lonLat(b: Box, lon: number, lat: number): [number, number] {
  return [b.x + ((lon + 180) / 360) * b.w, b.y + ((90 - lat) / 180) * b.h];
}

/** Stylised world map with numbered pins for the pictured stories. */
export function drawWorldMap(
  cv: Canvas,
  b: Box,
  pins: Array<{ n: number; at: [number, number]; off?: [number, number] }>,
  ink: RGB,
  land: RGB,
  pinFill: RGB,
  pinText: RGB,
): void {
  for (const poly of LAND) cv.poly(poly.map(([lo, la]) => lonLat(b, lo, la)), land);
  for (const p of pins) {
    const [tx, ty] = lonLat(b, p.at[0], p.at[1]);
    const cx = tx + (p.off ? p.off[0] : 0);
    const cy = ty + (p.off ? p.off[1] : 0);
    if (p.off && (p.off[0] !== 0 || p.off[1] !== 0)) {
      cv.circle(tx, ty, 1.9, ink);
      cv.seg(tx, ty, cx, cy, 1.1, ink);
    }
    cv.circle(cx, cy, 8.4, ink);
    cv.circle(cx, cy, 7.0, pinFill);
    const s = p.n >= 10 ? 8.2 : 9.6;
    drawText(cv, String(p.n), cx, cy - s / 2 - 0.5, { size: s, weight: 2.6, color: pinText, align: 'center' });
  }
}

export const SCENES: Record<string, (cv: Canvas, b: Box) => void> = {
  kyiv: sceneKyiv,
  beijing: sceneBeijing,
  un: sceneUN,
  heat: sceneHeat,
  clipper: sceneClipper,
  satweapon: sceneSatWeapon,
  parliament: sceneParliament,
};
