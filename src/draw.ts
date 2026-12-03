// Minimal deterministic raster canvas + PNG encoder (Node standard library
// only). No clocks, no randomness: the same code always produces the same
// bytes, which the competition's two-run rule requires.

import { deflateSync } from 'node:zlib';

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export const rgb = (r: number, g: number, b: number): RGB => ({ r, g, b });

export class Canvas {
  readonly w: number;
  readonly h: number;
  private readonly px: Uint8Array;
  private clip: { x0: number; y0: number; x1: number; y1: number } | null = null;

  /** Restrict painting to a rectangle (used to keep scenes inside their box). */
  setClip(x: number, y: number, w: number, h: number): void {
    this.clip = { x0: Math.floor(x), y0: Math.floor(y), x1: Math.ceil(x + w), y1: Math.ceil(y + h) };
  }

  clearClip(): void {
    this.clip = null;
  }

  constructor(w: number, h: number, bg: RGB) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h * 3);
    for (let i = 0; i < w * h; i++) {
      this.px[i * 3] = bg.r;
      this.px[i * 3 + 1] = bg.g;
      this.px[i * 3 + 2] = bg.b;
    }
  }

  /** Paint one pixel, alpha-blended over what is there. a in [0,1]. */
  set(x: number, y: number, c: RGB, a = 1): void {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= this.w || yi >= this.h) return;
    if (this.clip && (xi < this.clip.x0 || yi < this.clip.y0 || xi >= this.clip.x1 || yi >= this.clip.y1)) return;
    const i = (yi * this.w + xi) * 3;
    if (a >= 1) {
      this.px[i] = c.r;
      this.px[i + 1] = c.g;
      this.px[i + 2] = c.b;
    } else if (a > 0) {
      this.px[i] = Math.round(this.px[i] * (1 - a) + c.r * a);
      this.px[i + 1] = Math.round(this.px[i + 1] * (1 - a) + c.g * a);
      this.px[i + 2] = Math.round(this.px[i + 2] * (1 - a) + c.b * a);
    }
  }

  rect(x: number, y: number, w: number, h: number, c: RGB, a = 1): void {
    const x0 = Math.max(0, Math.floor(x));
    const y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(this.w, Math.ceil(x + w));
    const y1 = Math.min(this.h, Math.ceil(y + h));
    for (let yy = y0; yy < y1; yy++)
      for (let xx = x0; xx < x1; xx++) this.set(xx, yy, c, a);
  }

  circle(cx: number, cy: number, r: number, c: RGB, a = 1): void {
    const x0 = Math.floor(cx - r);
    const x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r);
    const y1 = Math.ceil(cy + r);
    for (let yy = y0; yy <= y1; yy++)
      for (let xx = x0; xx <= x1; xx++) {
        const dx = xx + 0.5 - cx;
        const dy = yy + 0.5 - cy;
        if (dx * dx + dy * dy <= r * r) this.set(xx, yy, c, a);
      }
  }

  /** Filled polygon (even-odd scanline). pts are [x, y] pairs. */
  poly(pts: Array<[number, number]>, c: RGB, a = 1): void {
    if (pts.length < 3) return;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [, y] of pts) {
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const y0 = Math.max(0, Math.floor(minY));
    const y1 = Math.min(this.h - 1, Math.ceil(maxY));
    for (let yy = y0; yy <= y1; yy++) {
      const yc = yy + 0.5;
      const xs: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const [x1, yv1] = pts[i]!;
        const [x2, yv2] = pts[(i + 1) % pts.length]!;
        if ((yv1 <= yc && yv2 > yc) || (yv2 <= yc && yv1 > yc)) {
          xs.push(x1 + ((yc - yv1) / (yv2 - yv1)) * (x2 - x1));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(0, Math.floor(xs[i]!));
        const xb = Math.min(this.w - 1, Math.ceil(xs[i + 1]!));
        for (let xx = xa; xx <= xb; xx++) this.set(xx, yy, c, a);
      }
    }
  }

  /** Thick segment with round caps, drawn by stamping discs along its length. */
  seg(x1: number, y1: number, x2: number, y2: number, w: number, c: RGB, a = 1): void {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(len / Math.max(1, w / 3)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      this.circle(x1 + dx * t, y1 + dy * t, w / 2, c, a);
    }
  }

  /** Polyline through points; optionally closed back to the first point. */
  line(pts: Array<[number, number]>, w: number, c: RGB, a = 1, close = false): void {
    for (let i = 0; i + 1 < pts.length; i++)
      this.seg(pts[i]![0], pts[i]![1], pts[i + 1]![0], pts[i + 1]![1], w, c, a);
    if (close && pts.length > 2)
      this.seg(pts[pts.length - 1]![0], pts[pts.length - 1]![1], pts[0]![0], pts[0]![1], w, c, a);
  }

  /** Dashed polyline: dash/gap are lengths in pixels along the path. */
  dashed(pts: Array<[number, number]>, w: number, c: RGB, dash: number, gap: number, a = 1): void {
    let carry = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      let [x1, y1] = pts[i]!;
      const [x2, y2] = pts[i + 1]!;
      const total = Math.hypot(x2 - x1, y2 - y1);
      let done = 0;
      let on = carry % (dash + gap) < dash;
      while (done < total) {
        const phase = (carry + done) % (dash + gap);
        const remain = on ? dash - phase : dash + gap - phase;
        const step = Math.min(remain, total - done);
        const t0 = done / total;
        const t1 = (done + step) / total;
        if (on)
          this.seg(
            x1 + (x2 - x1) * t0,
            y1 + (y2 - y1) * t0,
            x1 + (x2 - x1) * t1,
            y1 + (y2 - y1) * t1,
            w,
            c,
            a,
          );
        done += step;
        on = !on;
      }
      carry += total;
      x1 = x2;
      y1 = y2;
    }
  }

  /** The raw RGB bytes (row-major, no padding). */
  raw(): Uint8Array {
    return this.px;
  }
}

// ---- PNG encoding -----------------------------------------------------------

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  out.set(data, 8);
  const crcData = new Uint8Array(4 + data.length);
  crcData.set(Buffer.from(type, 'ascii'), 0);
  crcData.set(data, 4);
  out.writeUInt32BE(crc32(crcData), 8 + data.length);
  return out;
}

/** Encode the canvas as a PNG with fixed settings: identical bytes every run. */
export function encodePNG(cv: Canvas): Buffer {
  const { w, h } = cv;
  const raw = cv.raw();
  const scan = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    scan[y * (w * 3 + 1)] = 0; // filter: none, fixed for determinism
    scan.set(raw.subarray(y * w * 3, (y + 1) * w * 3), y * (w * 3 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: truecolour RGB
  const idat = deflateSync(scan, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', new Uint8Array(idat)),
    chunk('IEND', new Uint8Array(0)),
  ]);
}
