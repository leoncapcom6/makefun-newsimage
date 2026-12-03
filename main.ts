// "The World in One Day" — a one-page broadsheet that sums up the world news
// of Thursday 3 December 2026 in a single 1024x1024 image.
//
// The program is a small procedural newspaper press: it lays out a masthead
// with the date as the largest text on the page, one lead story with a drawn
// scene, six illustrated story panels, a briefs strip and a sources line.
// All rendering is done with the Node standard library only (see src/), with
// no clocks and no randomness, so two runs write byte-identical PNG files.
//
// The news itself lives in src/news.ts as a separate data block: refreshing
// the stories for the final news cycle means editing that one file.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Canvas, encodePNG, rgb, type RGB } from './src/draw.ts';
import { drawText, drawWrapped, measure } from './src/font.ts';
import { SCENES } from './src/scenes.ts';
import { BRIEFS, LEAD, LEAD_SUB, MASTHEAD, PANELS_BOTTOM, PANELS_TOP, SOURCES_LINE, type Story } from './src/news.ts';

const W = 1024;
const H = 1024;
const M = 30; // page margin
const RIGHT = W - M;

const PAPER = rgb(246, 241, 227);
const PANEL_BG = rgb(255, 253, 244);
const INK = rgb(22, 26, 38);
const NAVY = rgb(16, 42, 86);
const RED = rgb(178, 32, 32);
const MUTED = rgb(102, 100, 92);
const WHITE = rgb(252, 252, 248);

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

/** Red tag chip with white label; returns the chip width. */
function tagChip(cv: Canvas, x: number, y: number, text: string): number {
  const w = measure(text, 13.5, 0.5) + 18;
  cv.rect(x, y, w, 23, RED);
  drawText(cv, text, x + 9, y + 5, { size: 13.5, weight: 2.5, color: WHITE, tracking: 0.5 });
  return w;
}

function dateline(cv: Canvas, y: number, text: string): void {
  drawText(cv, text, RIGHT - 14, y + 4, { size: 14.5, weight: 2.4, color: NAVY, align: 'right' });
}

function panelFrame(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, PANEL_BG);
  box(cv, x, y, w, h, 2, INK);
}

function sceneBox(cv: Canvas, story: Story, x: number, y: number, w: number, h: number): void {
  const draw = SCENES[story.scene];
  cv.setClip(x, y, w, h);
  if (draw) draw(cv, { x, y, w, h });
  cv.clearClip();
  box(cv, x, y, w, h, 1.6, INK);
}

// ---- masthead ----------------------------------------------------------------

function masthead(cv: Canvas): void {
  drawText(cv, MASTHEAD.kicker, W / 2, 34, { size: 15, weight: 2.2, color: RED, align: 'center', tracking: 3 });
  drawText(cv, MASTHEAD.weekday, W / 2, 57, { size: 27, weight: 3.2, color: NAVY, align: 'center', tracking: 12 });
  drawText(cv, MASTHEAD.dateLine, W / 2, 90, { size: 76, weight: 8, color: INK, align: 'center', tracking: 1 });
  hline(cv, M, RIGHT, 180, 4.5, INK);
  hline(cv, M, RIGHT, 189, 1.6, INK);
  drawText(cv, MASTHEAD.strap, W / 2, 198, { size: 15.5, weight: 2.2, color: MUTED, align: 'center', tracking: 0.5 });
}

// ---- lead story ----------------------------------------------------------------

function lead(cv: Canvas): void {
  const y = 224;
  const h = 284;
  panelFrame(cv, M, y, RIGHT - M, h);
  tagChip(cv, M + 14, y + 12, LEAD.tag);
  dateline(cv, y + 12, LEAD.dateline);
  // scene with a caption bar (the Kharkiv brief rides on the picture)
  const sx = M + 14;
  const sy = y + 46;
  const sw = 336;
  const sh = h - 60;
  sceneBox(cv, LEAD, sx, sy, sw, sh);
  cv.rect(sx, sy + sh - 26, sw, 26, rgb(10, 10, 16), 0.82);
  drawText(cv, LEAD_SUB, sx + sw / 2, sy + sh - 20, { size: 13, weight: 2.3, color: WHITE, align: 'center' });
  // headline + summary
  const tx = sx + sw + 18;
  const tw = RIGHT - 14 - tx;
  drawWrapped(cv, LEAD.headline, tx, y + 44, tw, { size: 40, weight: 4.8, color: NAVY, lineHeight: 50 });
  drawWrapped(cv, LEAD.summary, tx, y + 152, tw, { size: 17.5, weight: 2.1, color: INK, lineHeight: 23 });
}

// ---- story panels ----------------------------------------------------------------

/** Top row: scene strip on top, headline and summary below. */
function panelTop(cv: Canvas, story: Story, x: number, y: number, w: number, h: number): void {
  panelFrame(cv, x, y, w, h);
  tagChip(cv, x + 10, y + 10, story.tag);
  drawText(cv, story.dateline, x + w - 10, y + 14, { size: 12, weight: 2.2, color: NAVY, align: 'right' });
  sceneBox(cv, story, x + 10, y + 40, w - 20, 76);
  drawWrapped(cv, story.headline, x + 12, y + 124, w - 24, { size: 21, weight: 3, color: NAVY, lineHeight: 26, maxLines: 2 });
  drawWrapped(cv, story.summary, x + 12, y + 180, w - 24, { size: 15, weight: 2, color: INK, lineHeight: 19.5, maxLines: 3 });
}

/** Bottom row: scene on the left, text on the right. */
function panelSide(cv: Canvas, story: Story, x: number, y: number, w: number, h: number): void {
  panelFrame(cv, x, y, w, h);
  sceneBox(cv, story, x + 10, y + 10, 96, h - 20);
  const tx = x + 118;
  const tw = x + w - 12 - tx;
  drawText(cv, story.tag, tx, y + 12, { size: 12.5, weight: 2.5, color: RED, tracking: 0.5 });
  drawWrapped(cv, story.headline, tx, y + 34, tw, { size: 18, weight: 2.9, color: NAVY, lineHeight: 22.5, maxLines: 3 });
  drawWrapped(cv, story.summary, tx, y + 106, tw, { size: 14, weight: 2, color: INK, lineHeight: 17.5, maxLines: 2 });
}

// ---- briefs + footer -------------------------------------------------------------

function briefs(cv: Canvas): void {
  hline(cv, M, RIGHT, 930, 2, INK);
  const colW = (RIGHT - M - 24) / 2;
  BRIEFS.forEach((b, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = M + col * (colW + 24);
    const y = 940 + row * 24;
    cv.rect(x, y + 3, 8, 8, RED);
    drawText(cv, b, x + 16, y, { size: 13.5, weight: 2.4, color: INK });
  });
  drawText(cv, SOURCES_LINE, W / 2, 994, { size: 11.5, weight: 1.9, color: MUTED, align: 'center', tracking: 0.5 });
}

// ---- assemble ----------------------------------------------------------------------

function buildPoster(): Canvas {
  const cv = new Canvas(W, H, PAPER);
  box(cv, 14, 14, W - 28, H - 28, 3, INK);
  box(cv, 21, 21, W - 42, H - 42, 1.2, INK);
  masthead(cv);
  lead(cv);
  const pw = (RIGHT - M - 28) / 3;
  PANELS_TOP.forEach((s, i) => panelTop(cv, s, M + i * (pw + 14), 520, pw, 236));
  PANELS_BOTTOM.forEach((s, i) => panelSide(cv, s, M + i * (pw + 14), 768, pw, 152));
  briefs(cv);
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
