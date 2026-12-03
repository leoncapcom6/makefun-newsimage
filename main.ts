// "The World in One Day" — a one-page broadsheet that sums up the world news
// of Thursday 3 December 2026 in a single 1024x1024 image.
//
// The layout copies the grammar of the reference edition the reader asked
// for: a giant date, a strip of the day's key numbers, a region strip, a
// UTC timeline, ten numbered story panels with verification badges, a
// world map with numbered pins, a numbered "also on" list, and a DATE
// CHECK box that names what was deliberately left out and why.
//
// All rendering is done with the Node standard library only (see src/),
// with no clocks and no randomness, so two runs write byte-identical PNG
// files. The news itself lives in src/news.ts as a separate data block:
// refreshing the stories means editing that one file.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Canvas, encodePNG, rgb, type RGB } from './src/draw.ts';
import { drawText, drawWrapped, measure } from './src/font.ts';
import { SCENES, drawWorldMap } from './src/scenes.ts';
import {
  ALSO,
  DATE_CHECK,
  HEADER,
  REGIONS,
  ROW_A,
  ROW_B,
  ROW_C,
  STATS,
  TIMELINE,
  type Badge,
  type PanelStory,
} from './src/news.ts';

const W = 1024;
const H = 1024;
const M = 30; // page margin
const RIGHT = W - M;
const CW = RIGHT - M; // content width

const PAPER = rgb(246, 241, 227);
const PANEL_BG = rgb(255, 253, 244);
const INK = rgb(22, 26, 38);
const NAVY = rgb(16, 42, 86);
const RED = rgb(178, 32, 32);
const MUTED = rgb(102, 100, 92);
const WHITE = rgb(252, 252, 248);
const BAND = rgb(238, 231, 212);

const BADGE_COLORS: Record<Badge, RGB> = {
  CONFIRMED: rgb(30, 118, 50),
  REPORTED: rgb(190, 110, 20),
  CLAIM: rgb(178, 32, 32),
  OFFICIAL: rgb(16, 42, 86),
};

function hline(cv: Canvas, x1: number, x2: number, y: number, w: number, c: RGB): void {
  cv.rect(x1, y - w / 2, x2 - x1, w, c);
}

function box(cv: Canvas, x: number, y: number, w: number, h: number, lw: number, c: RGB): void {
  cv.line(
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    lw,
    c,
    1,
    true,
  );
}

function panelFrame(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, PANEL_BG);
  box(cv, x, y, w, h, 2, INK);
}

/** Red disc with the panel number, drawn over scenes and bars. */
function numBadge(cv: Canvas, cx: number, cy: number, r: number, n: number): void {
  cv.circle(cx, cy, r + 1.6, PAPER);
  cv.circle(cx, cy, r, RED);
  const s = n >= 10 ? r * 1.05 : r * 1.25;
  drawText(cv, String(n), cx, cy - s / 2 - 0.5, { size: s, weight: 3, color: WHITE, align: 'center' });
}

/** Verification badge chip, right-aligned at (rightX, y). Returns its width. */
function badgeChip(cv: Canvas, rightX: number, y: number, badge: Badge, h: number, size: number): number {
  const w = measure(badge, size, 0.4) + 13;
  cv.rect(rightX - w, y, w, h, BADGE_COLORS[badge]);
  drawText(cv, badge, rightX - w + 6.5, y + (h - size) / 2 - 0.5, {
    size,
    weight: 2.6,
    color: WHITE,
    tracking: 0.4,
  });
  return w;
}

function cityField(s: PanelStory): string {
  return s.dateline.split(',')[0] + ' · ' + s.field;
}

function sceneBox(cv: Canvas, story: PanelStory, x: number, y: number, w: number, h: number): void {
  const draw = story.scene ? SCENES[story.scene] : undefined;
  cv.setClip(x, y, w, h);
  if (draw) draw(cv, { x, y, w, h });
  cv.clearClip();
  box(cv, x, y, w, h, 1.6, INK);
}

// ---- header -------------------------------------------------------------------

function header(cv: Canvas): void {
  drawText(cv, HEADER.title, M, 32, { size: 16, weight: 3.4, color: INK, tracking: 1 });
  drawText(cv, HEADER.stats, RIGHT, 37, { size: 10.5, weight: 2.2, color: rgb(70, 68, 60), align: 'right' });
  hline(cv, M, RIGHT, 56, 3, INK);
  hline(cv, M, RIGHT, 61.5, 1, INK);
  drawText(cv, HEADER.dateLine, M, 70, { size: 74, weight: 8, color: INK, tracking: 1 });
  drawText(cv, HEADER.strap, M, 152, { size: 13, weight: 2.4, color: RED, tracking: 0.3 });
  hline(cv, M, RIGHT, 172, 2, INK);
}

// ---- stat strip -----------------------------------------------------------------

function statStrip(cv: Canvas): void {
  const cellW = CW / STATS.length;
  STATS.forEach((s, i) => {
    const cx = M + cellW * (i + 0.5);
    drawText(cv, s.num, cx, 182, { size: 25, weight: 3.6, color: INK, align: 'center' });
    drawText(cv, s.cap, cx, 214, { size: 8.8, weight: 2.2, color: MUTED, align: 'center' });
    if (i > 0) cv.rect(M + cellW * i - 0.75, 186, 1.5, 40, rgb(190, 184, 168));
  });
  hline(cv, M, RIGHT, 234, 1.6, INK);
}

// ---- region strip -----------------------------------------------------------------

function regionStrip(cv: Canvas): void {
  const y = 240;
  const h = 22;
  const total = REGIONS.reduce((a, r) => a + r.count, 0);
  const base = 52;
  const per = (CW - base * REGIONS.length) / total;
  let x = M;
  for (const r of REGIONS) {
    const w = base + per * r.count;
    cv.rect(x, y, w - 1.5, h, rgb(r.color[0], r.color[1], r.color[2]));
    drawText(cv, `${r.name} ${r.count}`, x + w / 2 - 0.75, y + (h - 8.6) / 2 - 0.5, {
      size: 8.6,
      weight: 2.4,
      color: WHITE,
      align: 'center',
    });
    x += w;
  }
}

// ---- timeline strip -----------------------------------------------------------------

function timelineStrip(cv: Canvas): void {
  const y = 267;
  const h = 21;
  cv.rect(M, y, CW, h, BAND);
  let x = M + 8;
  drawText(cv, 'THURSDAY IN UTC', x, y + (h - 10) / 2 - 0.5, { size: 10, weight: 2.8, color: NAVY });
  x += measure('THURSDAY IN UTC', 10) + 16;
  TIMELINE.forEach((t, i) => {
    if (i > 0) {
      drawText(cv, '·', x, y + (h - 10) / 2 - 0.5, { size: 10, weight: 2.4, color: MUTED });
      x += measure('·', 10) + 10;
    }
    drawText(cv, t.time, x, y + (h - 10) / 2 - 0.5, { size: 10, weight: 2.8, color: RED });
    x += measure(t.time, 10) + 5;
    drawText(cv, t.text, x, y + (h - 10) / 2 - 0.5, { size: 10, weight: 2.2, color: INK });
    x += measure(t.text, 10) + 10;
  });
}

// ---- Row A: wide pictured panels -----------------------------------------------------------------

function panelA(cv: Canvas, s: PanelStory, x: number, y: number, w: number, h: number): void {
  panelFrame(cv, x, y, w, h);
  const sx = x + 9;
  const sy = y + 9;
  const sw = w - 18;
  const sh = 66;
  sceneBox(cv, s, sx, sy, sw, sh);
  cv.rect(sx, sy + sh - 17, sw, 17, INK, 0.88);
  drawText(cv, s.bar, sx + sw / 2, sy + sh - 17 + 3, { size: 11.5, weight: 2.8, color: WHITE, align: 'center' });
  numBadge(cv, x + 18, y + 18, 11, s.n);
  drawText(cv, cityField(s), x + 10, y + 84, { size: 9.8, weight: 2.6, color: NAVY });
  badgeChip(cv, x + w - 10, y + 82, s.badge, 16, 9.2);
  drawWrapped(cv, s.headline, x + 10, y + 102, w - 20, { size: 17, weight: 3.4, color: NAVY, lineHeight: 21, maxLines: 2 });
  drawWrapped(cv, s.summary, x + 10, y + 150, w - 20, { size: 10.2, weight: 2, color: INK, lineHeight: 12.8, maxLines: 2 });
  if (s.why) {
    const pre = 'WHY IT MATTERS ';
    drawText(cv, pre, x + 10, y + 182, { size: 8.8, weight: 2.8, color: RED });
    drawText(cv, s.why.toUpperCase(), x + 10 + measure(pre, 8.8), y + 182, { size: 8.8, weight: 2.2, color: RED });
  }
  drawText(cv, s.source, x + 10, y + 195, { size: 8.2, weight: 2, color: MUTED });
}

// ---- Rows B/C: text panels with a mini-bar -----------------------------------------------------------------

function panelB(cv: Canvas, s: PanelStory, x: number, y: number, w: number, h: number): void {
  panelFrame(cv, x, y, w, h);
  cv.rect(x, y, w, 20, NAVY);
  drawText(cv, s.bar, x + w / 2, y + 4.5, { size: 10.8, weight: 2.6, color: WHITE, align: 'center' });
  numBadge(cv, x + 11, y + 10, 9.5, s.n);
  drawText(cv, cityField(s), x + 10, y + 27, { size: 9, weight: 2.5, color: NAVY });
  badgeChip(cv, x + w - 10, y + 25, s.badge, 15, 8.2);
  drawWrapped(cv, s.headline, x + 10, y + 44, w - 20, { size: 13.8, weight: 3.2, color: NAVY, lineHeight: 17, maxLines: 3 });
  drawWrapped(cv, s.summary, x + 10, y + 84, w - 20, { size: 9.7, weight: 2, color: INK, lineHeight: 12.2, maxLines: 3 });
  drawText(cv, s.source, x + 10, y + 126, { size: 8, weight: 2, color: MUTED });
}

// ---- Row C pictured panel (Clipper) -----------------------------------------------------------------

function panelCScene(cv: Canvas, s: PanelStory, x: number, y: number, w: number, h: number): void {
  panelFrame(cv, x, y, w, h);
  const sx = x + 9;
  const sy = y + 9;
  const sw = w - 18;
  const sh = 38;
  sceneBox(cv, s, sx, sy, sw, sh);
  cv.rect(sx, sy + sh - 14, sw, 14, INK, 0.88);
  drawText(cv, s.bar, sx + sw / 2, sy + sh - 14 + 2.5, { size: 9.5, weight: 2.6, color: WHITE, align: 'center' });
  numBadge(cv, x + 15, y + 15, 9, s.n);
  drawText(cv, cityField(s), x + 10, y + 55, { size: 9, weight: 2.5, color: NAVY });
  badgeChip(cv, x + w - 10, y + 53, s.badge, 15, 8.2);
  drawWrapped(cv, s.headline, x + 10, y + 71, w - 20, { size: 12.8, weight: 3.2, color: NAVY, lineHeight: 16, maxLines: 2 });
  drawWrapped(cv, s.summary, x + 10, y + 105, w - 20, { size: 9.4, weight: 2, color: INK, lineHeight: 11.8, maxLines: 2 });
  drawText(cv, s.source, x + 10, y + 132, { size: 7.8, weight: 2, color: MUTED });
}

// ---- Map panel -----------------------------------------------------------------

const PIN_OFFSETS: Record<number, [number, number]> = {
  6: [13, -8],
  9: [14, 12],
  10: [-14, 10],
};

function mapPanel(cv: Canvas, x: number, y: number, w: number, h: number): void {
  panelFrame(cv, x, y, w, h);
  cv.rect(x, y, w, 20, NAVY);
  drawText(cv, 'WHERE IT HAPPENED', x + w / 2, y + 4.5, { size: 10.8, weight: 2.6, color: WHITE, align: 'center' });
  const mb = { x: x + 9, y: y + 25, w: w - 18, h: 96 };
  cv.rect(mb.x, mb.y, mb.w, mb.h, rgb(233, 226, 208));
  const pins = [...ROW_A, ...ROW_B, ...ROW_C].map((s) => ({
    n: s.n,
    at: s.pin,
    off: PIN_OFFSETS[s.n] ?? ([0, 0] as [number, number]),
  }));
  cv.setClip(mb.x, mb.y, mb.w, mb.h);
  drawWorldMap(cv, mb, pins, INK, rgb(168, 156, 128), RED, WHITE);
  cv.clearClip();
  box(cv, mb.x, mb.y, mb.w, mb.h, 1.4, INK);
  drawText(cv, 'PINS = PICTURED STORIES 1–10', x + w / 2, y + 128, { size: 7.8, weight: 2, color: MUTED, align: 'center' });
}

// ---- Also-on list -----------------------------------------------------------------

function alsoOn(cv: Canvas): void {
  const y = 815;
  drawText(cv, 'ALSO ON THURSDAY 3 DECEMBER', M, y, { size: 12, weight: 3, color: INK });
  const w1 = measure('ALSO ON THURSDAY 3 DECEMBER', 12);
  drawText(cv, '— 18 MORE DATED STORIES', M + w1 + 8, y, { size: 12, weight: 2.6, color: RED });
  hline(cv, M, RIGHT, 834, 1.6, INK);
  const colW = (CW - 14) / 2;
  const perCol = Math.ceil(ALSO.length / 2);
  ALSO.forEach((item, i) => {
    const col = Math.floor(i / perCol);
    const row = i % perCol;
    const cx = M + col * (colW + 14);
    const yy = 842 + row * 11.6;
    drawText(cv, String(item.n), cx, yy, { size: 9.6, weight: 3, color: RED });
    drawText(cv, `${item.text} (${item.source})`, cx + 22, yy, { size: 9.6, weight: 2.1, color: INK });
  });
}

// ---- Date check -----------------------------------------------------------------

function dateCheck(cv: Canvas): void {
  const y = 950;
  const h = 50;
  cv.rect(M, y, CW, h, PANEL_BG);
  box(cv, M, y, CW, h, 1.6, INK);
  cv.rect(M, y, 64, h, RED);
  drawText(cv, 'DATE', M + 32, y + 9, { size: 12, weight: 3, color: WHITE, align: 'center' });
  drawText(cv, 'CHECK', M + 32, y + 27, { size: 12, weight: 3, color: WHITE, align: 'center' });
  drawWrapped(cv, DATE_CHECK, M + 74, y + 6, CW - 74 - 8, { size: 8.6, weight: 1.9, color: INK, lineHeight: 11.3, maxLines: 4 });
}

// ---- assemble ----------------------------------------------------------------------

function buildPoster(): Canvas {
  const cv = new Canvas(W, H, PAPER);
  box(cv, 14, 14, W - 28, H - 28, 3, INK);
  box(cv, 21, 21, W - 42, H - 42, 1.2, INK);
  header(cv);
  statStrip(cv);
  regionStrip(cv);
  timelineStrip(cv);
  const aw = (CW - 24) / 3;
  ROW_A.forEach((s, i) => panelA(cv, s, M + i * (aw + 12), 294, aw, 206));
  const bw = (CW - 30) / 4;
  ROW_B.forEach((s, i) => panelB(cv, s, M + i * (bw + 10), 507, bw, 146));
  ROW_C.forEach((s, i) => {
    const x = M + i * (bw + 10);
    if (s.scene) panelCScene(cv, s, x, 660, bw, 146);
    else panelB(cv, s, x, 660, bw, 146);
  });
  mapPanel(cv, M + 3 * (bw + 10), 660, bw, 146);
  alsoOn(cv);
  dateCheck(cv);
  return cv;
}

function main(): void {
  const png = encodePNG(buildPoster());
  // Self-check against the competition limits before writing anything.
  const w = png.readUInt32BE(16);
  const h = png.readUInt32BE(20);
  if (w > 1024 || h > 1024 || png.length > 1_048_576) {
    console.error(`refusing to write entry.png: ${w}x${h}, ${png.length} bytes exceeds the limits`);
    process.exit(1);
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'entry.png'), png);
  console.error(`entry.png written: ${w}x${h}, ${png.length} bytes`);
}

main();
