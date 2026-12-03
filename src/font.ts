// A hand-drawn stroke (single-line skeleton) font, defined as polylines in a
// 6 x 9 box per glyph. Drawing strokes with round caps gives clean, even text
// at any size with no font files and no dependencies — the renderer stays
// standard-library only and byte-for-byte deterministic.
//
// Text is set in capitals: lowercase letters reuse the capital shapes at a
// smaller scale (small caps), which suits a newspaper poster and keeps the
// glyph set compact.

import { Canvas, type RGB } from './draw.ts';

type Pt = [number, number];
type Glyph = Pt[][];

const G: Record<string, Glyph> = {
  A: [[[0, 9], [3, 0], [6, 9]], [[1.3, 6], [4.7, 6]]],
  B: [[[0, 0], [0, 9]], [[0, 0], [3.5, 0], [4.9, 1.3], [4.9, 3.2], [3.5, 4.5], [0, 4.5]], [[3.5, 4.5], [5.1, 5.8], [5.1, 7.7], [3.5, 9], [0, 9]]],
  C: [[[5.5, 2.1], [4.1, 0.6], [2.1, 0.1], [0.9, 1.1], [0.2, 3], [0.2, 6], [0.9, 7.9], [2.1, 8.9], [4.1, 8.9], [5.5, 6.9]]],
  D: [[[0, 0], [0, 9]], [[0, 0], [3.3, 0], [5.1, 1.9], [5.8, 4.5], [5.1, 7.1], [3.3, 9], [0, 9]]],
  E: [[[5.6, 0], [0, 0], [0, 9], [5.6, 9]], [[0, 4.5], [4.2, 4.5]]],
  F: [[[5.6, 0], [0, 0], [0, 9]], [[0, 4.5], [4.2, 4.5]]],
  G: [[[5.5, 2.1], [4.1, 0.6], [2.1, 0.1], [0.9, 1.1], [0.2, 3], [0.2, 6], [0.9, 7.9], [2.1, 8.9], [4.2, 8.9], [5.6, 7.5], [5.6, 5.3], [3.7, 5.3]]],
  H: [[[0, 0], [0, 9]], [[6, 0], [6, 9]], [[0, 4.5], [6, 4.5]]],
  I: [[[3, 0], [3, 9]], [[1.2, 0], [4.8, 0]], [[1.2, 9], [4.8, 9]]],
  J: [[[5.6, 0], [5.6, 6.6], [4.7, 8.5], [2.9, 9], [1.3, 8.2], [0.6, 6.6]]],
  K: [[[0, 0], [0, 9]], [[5.6, 0], [0.5, 4.7]], [[1.7, 3.5], [5.9, 9]]],
  L: [[[0, 0], [0, 9], [5.6, 9]]],
  M: [[[0, 9], [0, 0], [3, 5.2], [6, 0], [6, 9]]],
  N: [[[0, 9], [0, 0], [6, 9], [6, 0]]],
  O: [[[3, 0], [4.9, 0.7], [5.9, 2.8], [5.9, 6.2], [4.9, 8.3], [3, 9], [1.1, 8.3], [0.1, 6.2], [0.1, 2.8], [1.1, 0.7], [3, 0]]],
  P: [[[0, 9], [0, 0], [3.8, 0], [5.4, 1.5], [5.4, 3.7], [3.8, 5.2], [0, 5.2]]],
  Q: [[[3, 0], [4.9, 0.7], [5.9, 2.8], [5.9, 6.2], [4.9, 8.3], [3, 9], [1.1, 8.3], [0.1, 6.2], [0.1, 2.8], [1.1, 0.7], [3, 0]], [[3.9, 5.9], [6.3, 9.2]]],
  R: [[[0, 9], [0, 0], [3.8, 0], [5.4, 1.5], [5.4, 3.7], [3.8, 5.2], [0, 5.2]], [[3.3, 5.2], [6, 9]]],
  S: [[[5.4, 1.7], [4.2, 0.4], [2.1, 0.1], [0.9, 1], [0.6, 2.6], [1.5, 4], [4.5, 5], [5.4, 6.3], [5.1, 7.9], [3.9, 9], [1.8, 8.9], [0.6, 7.6]]],
  T: [[[0, 0], [6, 0]], [[3, 0], [3, 9]]],
  U: [[[0, 0], [0, 6.5], [0.9, 8.4], [2.2, 9], [3.8, 9], [5.1, 8.4], [6, 6.5], [6, 0]]],
  V: [[[0, 0], [3, 9], [6, 0]]],
  W: [[[0, 0], [1.4, 9], [3, 3.8], [4.6, 9], [6, 0]]],
  X: [[[0, 0], [6, 9]], [[6, 0], [0, 9]]],
  Y: [[[0, 0], [3, 4.4], [6, 0]], [[3, 4.4], [3, 9]]],
  Z: [[[0, 0], [6, 0], [0, 9], [6, 9]]],
  '0': [[[3, 0], [4.8, 0.7], [5.6, 2.8], [5.6, 6.2], [4.8, 8.3], [3, 9], [1.2, 8.3], [0.4, 6.2], [0.4, 2.8], [1.2, 0.7], [3, 0]]],
  '1': [[[1.5, 1.7], [3.2, 0], [3.2, 9]], [[1.1, 9], [5.1, 9]]],
  '2': [[[0.6, 1.9], [1.3, 0.6], [3, 0], [4.8, 0.8], [5.4, 2.5], [4.5, 4.5], [0.4, 9], [5.8, 9]]],
  '3': [[[0.6, 1.5], [2, 0.2], [4, 0.4], [5, 2], [4.1, 3.9], [2.3, 4.4]], [[2.3, 4.4], [4.4, 4.8], [5.2, 6.4], [4.5, 8.4], [2.5, 9], [0.7, 7.7]]],
  '4': [[[4.2, 9], [4.2, 0], [0, 6.4], [6, 6.4]]],
  '5': [[[5.4, 0], [1, 0], [0.8, 3.9], [3.3, 3.4], [5, 4.6], [5.2, 7], [3.9, 8.8], [1.8, 9], [0.4, 7.6]]],
  '6': [[[5, 1.9], [3.5, 0.3], [1.7, 1.2], [0.6, 3.6], [0.5, 6.2], [1.2, 8.3], [2.8, 9], [4.5, 8.5], [5.3, 6.7], [4.6, 4.9], [2.9, 4.3], [1, 5.1]]],
  '7': [[[0.4, 0], [5.8, 0], [2.6, 9]]],
  '8': [[[3, 4.5], [1.6, 3.9], [0.8, 2.3], [1.4, 0.7], [3, 0], [4.6, 0.7], [5.2, 2.3], [4.4, 3.9], [3, 4.5], [1.4, 5.1], [0.6, 6.7], [1.2, 8.4], [3, 9], [4.8, 8.4], [5.4, 6.7], [4.6, 5.1], [3, 4.5]]],
  '9': [[[1, 7.1], [2.5, 8.7], [4.3, 7.8], [5.4, 5.4], [5.5, 2.8], [4.6, 0.9], [3, 0.1], [1.4, 0.8], [0.7, 2.6], [1.3, 4.3], [2.9, 4.9], [5.3, 3.9]]],
  '.': [[[2.7, 8.6], [3.3, 8.6]]],
  ',': [[[3.1, 8], [2.6, 9.5]]],
  "'": [[[3.1, 0], [2.7, 1.8]]],
  '"': [[[1.9, 0], [1.6, 1.8]], [[4.4, 0], [4.1, 1.8]]],
  '-': [[[1.1, 4.5], [4.9, 4.5]]],
  '–': [[[0.5, 4.5], [5.5, 4.5]]],
  '—': [[[0.2, 4.5], [5.8, 4.5]]],
  ':': [[[2.9, 2.7], [3.1, 2.7]], [[2.9, 7.6], [3.1, 7.6]]],
  ';': [[[2.9, 2.7], [3.1, 2.7]], [[3.2, 7.3], [2.6, 9.5]]],
  '!': [[[3, 0], [3, 6.1]], [[2.9, 8.3], [3.1, 8.3]]],
  '?': [[[0.8, 1.7], [1.9, 0.4], [3.7, 0.2], [5, 1.3], [5, 2.9], [3.8, 4.3], [3, 5.1], [3, 6.5]], [[2.9, 8.4], [3.1, 8.4]]],
  '%': [[[0.7, 8.7], [5.3, 0.3]], [[1.5, 0.5], [2.5, 1.6], [1.5, 2.7], [0.5, 1.6], [1.5, 0.5]], [[4.5, 6.3], [5.5, 7.4], [4.5, 8.5], [3.5, 7.4], [4.5, 6.3]]],
  '&': [[[5.6, 8.8], [3.4, 5.6], [2.2, 3.9], [1.9, 2.2], [2.7, 0.7], [4.1, 0.3], [5.0, 1.3], [4.6, 2.9], [3.0, 5.0], [1.4, 6.6], [0.9, 8.1], [1.8, 9.0], [3.4, 8.8], [5.2, 7.2], [6.1, 5.9]]],
  '$': [[[5.4, 1.7], [4.2, 0.4], [2.1, 0.1], [0.9, 1], [0.6, 2.6], [1.5, 4], [4.5, 5], [5.4, 6.3], [5.1, 7.9], [3.9, 9], [1.8, 8.9], [0.6, 7.6]], [[3, 0], [3, 9]]],
  '(': [[[4.6, 0], [2.9, 1.6], [1.9, 4.5], [2.9, 7.4], [4.6, 9]]],
  ')': [[[1.4, 0], [3.1, 1.6], [4.1, 4.5], [3.1, 7.4], [1.4, 9]]],
  '/': [[[0.7, 9], [5.3, 0]]],
  '+': [[[3, 1.7], [3, 7.3]], [[0.9, 4.5], [5.1, 4.5]]],
  '·': [[[2.8, 4.4], [3.2, 4.4]]],
  '°': [[[2, 0.1], [3.5, 0.1], [3.5, 1.6], [2, 1.6], [2, 0.1]]],
  '→': [[[0.4, 4.5], [5.2, 4.5]], [[3.5, 2.3], [5.4, 4.5], [3.5, 6.7]]],
  ' ': [],
};

const ADVANCE = 6; // glyph box width, in font units
const CAP = 9; // glyph box height, in font units

export interface TextOpts {
  /** cap height in pixels */
  size: number;
  /** stroke width in pixels */
  weight: number;
  color: RGB;
  alpha?: number;
  align?: 'left' | 'center' | 'right';
  /** extra tracking in pixels between glyphs */
  tracking?: number;
}

function glyphFor(ch: string): { g: Glyph; small: boolean } {
  if (ch >= 'a' && ch <= 'z') return { g: G[ch.toUpperCase()] ?? [], small: true };
  return { g: G[ch] ?? G[ch.toUpperCase()] ?? [], small: false };
}

/** Width of a string in pixels at the given size/tracking. */
export function measure(text: string, size: number, tracking = 0): number {
  const unit = size / CAP;
  let w = 0;
  for (const ch of text) {
    const { small } = glyphFor(ch);
    w += ADVANCE * unit * (small ? 0.76 : 1) + tracking;
  }
  return text.length ? w - tracking : 0;
}

/** Draw one line of text with its baseline at y + size. Returns its width. */
export function drawText(cv: Canvas, text: string, x: number, y: number, o: TextOpts): number {
  const unit = o.size / CAP;
  const w = measure(text, o.size, o.tracking ?? 0);
  let cx = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  const a = o.alpha ?? 1;
  for (const ch of text) {
    const { g, small } = glyphFor(ch);
    const s = unit * (small ? 0.76 : 1);
    const yOff = small ? o.size * (1 - 0.76) : 0;
    for (const pl of g) {
      const pts: Array<[number, number]> = pl.map(([gx, gy]) => [cx + gx * s, y + yOff + gy * s]);
      cv.line(pts, o.weight, o.color, a);
    }
    cx += ADVANCE * s + (o.tracking ?? 0);
  }
  return w;
}

/** Greedy word wrap to a pixel width. Returns the lines. */
export function wrap(text: string, size: number, maxWidth: number, tracking = 0): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const word of words) {
    const trial = cur ? cur + ' ' + word : word;
    if (measure(trial, size, tracking) <= maxWidth || !cur) cur = trial;
    else {
      lines.push(cur);
      cur = word;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Draw wrapped text; returns the y just below the last line. */
export function drawWrapped(
  cv: Canvas,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  o: TextOpts & { lineHeight?: number; maxLines?: number },
): number {
  const lines = wrap(text, o.size, maxWidth, o.tracking ?? 0);
  const lh = o.lineHeight ?? o.size * 1.28;
  const n = o.maxLines ? Math.min(lines.length, o.maxLines) : lines.length;
  for (let i = 0; i < n; i++) drawText(cv, lines[i]!, x, y + i * lh, o);
  return y + n * lh;
}
