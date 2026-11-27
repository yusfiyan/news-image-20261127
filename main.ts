// THE WORLD IN ONE DAY — Friday 27 November 2026
//
// A front page for one day, painted entirely by this program. No image
// files, no downloads, no network: the page is a 1024x1024 RGBA buffer,
// the letters come from a tiny 5x7 pixel alphabet stored as bit rows,
// and the PNG bytes are assembled by hand with node:zlib. Run it twice
// and the two files are byte for byte the same.
//
// What the page says — six stories, each checked against live reporting
// on Friday 27 November 2026:
//   * LEAD: Trump tells Putin to pull back all military aggression in
//     Europe so a Russia-Ukraine deal can be made quickly — "a complete
//     bloodbath", he says of the monthly death toll. Posted on
//     Thanksgiving Day, after talks in China and a Mar-a-Lago meeting
//     with NATO chief Rutte.
//   * CAIRO: a fuel tanker overturns and explodes on the Ring Road;
//     at least 31 killed, 21 injured, 27 vehicles burned (CNN, BBC);
//     the driver is detained.
//   * JAZAN: a Houthi strike hits the Saudi refinery, 1 killed,
//     operations halted; Riyadh says it destroyed 50 Houthi positions;
//     the UK sanctions the Houthis.
//   * PYONGYANG: Kim Jong Un vows to expand the nuclear programme
//     and build more warheads after Trump's outreach.
//   * CONGO: Ebola passes 12,000 cases; fighting forces responders out.
//   * USA: rain, wind and floods plague Thanksgiving across the country.
//   Also today: a FedEx jet leaves the runway in Miami; Depardieu
//   faces trial; South Korea raises rates; the UK wins Swiss-style
//   EU rights.
//
// The program writes one file, and only to the absolute directory the
// grader hands it in MAKEFUN_OUTPUT_DIR — the repository is read-only
// when it runs, so no relative path is ever written.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

// Palette — every colour the page uses, in one place.
const PAL = {
  paper: [247, 242, 231, 255],
  ink: [26, 26, 26, 255],
  red: [176, 30, 30, 255],
  navy: [20, 38, 74, 255],
  navyDeep: [13, 25, 50, 255],
  navyMid: [46, 90, 172, 255],
  navySoft: [90, 130, 190, 255],
  green: [53, 208, 90, 255],
  gold: [255, 210, 63, 255],
  white: [255, 255, 255, 255],
  grey: [201, 210, 224, 255],
  night: [16, 24, 40, 255],
  orange: [255, 120, 40, 255],
  flame: [255, 170, 30, 255],
  smoke: [120, 120, 120, 255],
  teal: [0, 140, 130, 255],
  ember: [200, 60, 40, 255],
  dusk: [90, 30, 26, 255],
  road: [40, 40, 44, 255],
} as const;

type RGBA = readonly [number, number, number, number];

// The alphabet. One glyph = seven rows, each row a five-bit number:
// bit 4 is the leftmost pixel, bit 0 the rightmost. A set bit is ink.
// Letters are drawn upper-case; anything unknown falls back to blank.
const GLYPHS: Record<string, number[]> = {
  A: [0b01110, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001],
  B: [0b11110, 0b10001, 0b10001, 0b11110, 0b10001, 0b10001, 0b11110],
  C: [0b01110, 0b10001, 0b10000, 0b10000, 0b10000, 0b10001, 0b01110],
  D: [0b11110, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b11110],
  E: [0b11111, 0b10000, 0b10000, 0b11110, 0b10000, 0b10000, 0b11111],
  F: [0b11111, 0b10000, 0b10000, 0b11110, 0b10000, 0b10000, 0b10000],
  G: [0b01110, 0b10001, 0b10000, 0b10111, 0b10001, 0b10001, 0b01111],
  H: [0b10001, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001],
  I: [0b01110, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b01110],
  J: [0b00111, 0b00010, 0b00010, 0b00010, 0b00010, 0b10010, 0b01100],
  K: [0b10001, 0b10010, 0b10100, 0b11000, 0b10100, 0b10010, 0b10001],
  L: [0b10000, 0b10000, 0b10000, 0b10000, 0b10000, 0b10000, 0b11111],
  M: [0b10001, 0b11011, 0b10101, 0b10101, 0b10001, 0b10001, 0b10001],
  N: [0b10001, 0b11001, 0b10101, 0b10011, 0b10001, 0b10001, 0b10001],
  O: [0b01110, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110],
  P: [0b11110, 0b10001, 0b10001, 0b11110, 0b10000, 0b10000, 0b10000],
  Q: [0b01110, 0b10001, 0b10001, 0b10001, 0b10101, 0b10010, 0b01101],
  R: [0b11110, 0b10001, 0b10001, 0b11110, 0b10100, 0b10010, 0b10001],
  S: [0b01111, 0b10000, 0b10000, 0b01110, 0b00001, 0b00001, 0b11110],
  T: [0b11111, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100],
  U: [0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110],
  V: [0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01010, 0b00100],
  W: [0b10001, 0b10001, 0b10001, 0b10101, 0b10101, 0b11011, 0b10001],
  X: [0b10001, 0b10001, 0b01010, 0b00100, 0b01010, 0b10001, 0b10001],
  Y: [0b10001, 0b10001, 0b01010, 0b00100, 0b00100, 0b00100, 0b00100],
  Z: [0b11111, 0b00001, 0b00010, 0b00100, 0b01000, 0b10000, 0b11111],
  "0": [0b01110, 0b10001, 0b10011, 0b10101, 0b11001, 0b10001, 0b01110],
  "1": [0b00100, 0b01100, 0b00100, 0b00100, 0b00100, 0b00100, 0b01110],
  "2": [0b01110, 0b10001, 0b00001, 0b00110, 0b01000, 0b10000, 0b11111],
  "3": [0b11111, 0b00010, 0b00100, 0b00010, 0b00001, 0b10001, 0b01110],
  "4": [0b00010, 0b00110, 0b01010, 0b10010, 0b11111, 0b00010, 0b00010],
  "5": [0b11111, 0b10000, 0b11110, 0b00001, 0b00001, 0b10001, 0b01110],
  "6": [0b00110, 0b01000, 0b10000, 0b11110, 0b10001, 0b10001, 0b01110],
  "7": [0b11111, 0b00001, 0b00010, 0b00100, 0b01000, 0b01000, 0b01000],
  "8": [0b01110, 0b10001, 0b10001, 0b01110, 0b10001, 0b10001, 0b01110],
  "9": [0b01110, 0b10001, 0b10001, 0b01111, 0b00001, 0b00010, 0b01100],
  " ": [0, 0, 0, 0, 0, 0, 0],
  ".": [0, 0, 0, 0, 0, 0b01100, 0b01100],
  ",": [0, 0, 0, 0, 0b01100, 0b00100, 0b01000],
  ":": [0, 0b01100, 0b01100, 0, 0b01100, 0b01100, 0],
  ";": [0, 0b01100, 0b01100, 0, 0b01100, 0b00100, 0b01000],
  "!": [0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0, 0b00100],
  "?": [0b01110, 0b10001, 0b00001, 0b00010, 0b00100, 0, 0b00100],
  "'": [0b00100, 0b00100, 0b01000, 0, 0, 0, 0],
  '"': [0b01010, 0b01010, 0b01010, 0, 0, 0, 0],
  "-": [0, 0, 0, 0b01110, 0, 0, 0],
  "(": [0b00010, 0b00100, 0b01000, 0b01000, 0b01000, 0b00100, 0b00010],
  ")": [0b01000, 0b00100, 0b00010, 0b00010, 0b00010, 0b00100, 0b01000],
  "%": [0b11001, 0b11010, 0b00010, 0b00100, 0b01000, 0b01011, 0b10011],
  "/": [0b00001, 0b00010, 0b00010, 0b00100, 0b01000, 0b01000, 0b10000],
  "+": [0, 0b00100, 0b00100, 0b01110, 0b00100, 0b00100, 0],
  "&": [0b01100, 0b10010, 0b10100, 0b01000, 0b10101, 0b10010, 0b01101],
  $: [0b00100, 0b01111, 0b10100, 0b01110, 0b00101, 0b11110, 0b00100],
  "•": [0, 0, 0b01100, 0b01100, 0b01100, 0, 0],
  "=": [0, 0, 0b11111, 0, 0b11111, 0, 0],
};
const BLANK = [0, 0, 0, 0, 0, 0, 0];

// The page itself: one RGBA buffer, 1024 by 1024, plus the shapes and
// letters needed to lay out a newspaper front page.
const PW = 1024;
const PH = 1024;

class Page {
  buf = new Uint8Array(PW * PH * 4);

  // One pixel, silently clipped at the edges.
  set(x: number, y: number, c: RGBA): void {
    if (x < 0 || y < 0 || x >= PW || y >= PH) return;
    const at = (y * PW + x) * 4;
    this.buf[at] = c[0];
    this.buf[at + 1] = c[1];
    this.buf[at + 2] = c[2];
    this.buf[at + 3] = c[3];
  }

  // Solid rectangle.
  box(x: number, y: number, w: number, h: number, c: RGBA): void {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) this.set(i, j, c);
    }
  }

  // Rectangle outline of thickness t.
  frame(x: number, y: number, w: number, h: number, c: RGBA, t = 1): void {
    for (let k = 0; k < t; k++) {
      this.box(x + k, y + k, w - 2 * k, 1, c);
      this.box(x + k, y + h - 1 - k, w - 2 * k, 1, c);
      this.box(x + k, y + k, 1, h - 2 * k, c);
      this.box(x + w - 1 - k, y + k, 1, h - 2 * k, c);
    }
  }

  // Horizontal rule from x0 to x1.
  hRule(x0: number, x1: number, y: number, c: RGBA, t = 1): void {
    for (let k = 0; k < t; k++) this.box(x0, y + k, x1 - x0, 1, c);
  }

  // Vertical rule from y0 to y1.
  vRule(x: number, y0: number, y1: number, c: RGBA, t = 1): void {
    for (let k = 0; k < t; k++) this.box(x + k, y0, 1, y1 - y0, c);
  }

  // Straight segment, Bresenham, with a square brush of size t.
  seg(x0: number, y0: number, x1: number, y1: number, c: RGBA, t = 1): void {
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    let x = x0;
    let y = y0;
    for (;;) {
      for (let a = 0; a < t; a++) {
        for (let b = 0; b < t; b++) this.set(x + a, y + b, c);
      }
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y += sy;
      }
    }
  }

  // Filled disc.
  disc(cx: number, cy: number, r: number, c: RGBA): void {
    for (let y = -r; y <= r; y++) {
      const half = Math.floor(Math.sqrt(r * r - y * y));
      for (let x = -half; x <= half; x++) this.set(cx + x, cy + y, c);
    }
  }

  // Disc outline, stepped around the circle.
  ring(cx: number, cy: number, r: number, c: RGBA, t = 2): void {
    for (let deg = 0; deg < 360; deg++) {
      const rad = (deg * Math.PI) / 180;
      const x = Math.round(cx + r * Math.cos(rad));
      const y = Math.round(cy + r * Math.sin(rad));
      for (let i = 0; i < t; i++) {
        for (let j = 0; j < t; j++) this.set(x + i, y + j, c);
      }
    }
  }

  // Filled triangle, scanline by scanline.
  tri(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, c: RGBA): void {
    const top = Math.min(ay, by, cy);
    const bot = Math.max(ay, by, cy);
    const sides: [number, number, number, number][] = [
      [ax, ay, bx, by],
      [bx, by, cx, cy],
      [cx, cy, ax, ay],
    ];
    for (let y = top; y <= bot; y++) {
      const xs: number[] = [];
      for (const [x1, y1, x2, y2] of sides) {
        if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
          xs.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      const lo = Math.floor(Math.min(...xs));
      const hi = Math.ceil(Math.max(...xs));
      for (let x = lo; x <= hi; x++) this.set(x, y, c);
    }
  }

  // Fixed-seed scatter of dots inside a box (linear congruential).
  speckle(x0: number, y0: number, w: number, h: number, n: number, c: RGBA, seed: number): void {
    let s = seed;
    for (let i = 0; i < n; i++) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      const x = x0 + (s % w);
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      const y = y0 + (s % h);
      this.set(x, y, c);
      this.set(x + 1, y, c);
    }
  }

  // --- letters ---
  measure(s: string, scale: number): number {
    return s.toUpperCase().length * 6 * scale - scale;
  }

  str(s: string, x: number, y: number, scale: number, c: RGBA): void {
    let pen = x;
    for (const ch of s.toUpperCase()) {
      const rows = GLYPHS[ch] ?? BLANK;
      for (let r = 0; r < 7; r++) {
        const bits = rows[r];
        for (let col = 0; col < 5; col++) {
          if ((bits >> (4 - col)) & 1) {
            this.box(pen + col * scale, y + r * scale, scale, scale, c);
          }
        }
      }
      pen += 6 * scale;
    }
  }

  strMid(s: string, cx: number, y: number, scale: number, c: RGBA): void {
    this.str(s, Math.round(cx - this.measure(s, scale) / 2), y, scale, c);
  }

  // Greedy wrap: as many whole words per line as fit in maxWidth.
  wrap(s: string, maxWidth: number, scale: number): string[] {
    const out: string[] = [];
    let cur = "";
    for (const word of s.split(" ")) {
      const next = cur === "" ? word : cur + " " + word;
      if (this.measure(next, scale) <= maxWidth) {
        cur = next;
      } else {
        if (cur !== "") out.push(cur);
        cur = word;
      }
    }
    if (cur !== "") out.push(cur);
    return out;
  }
}

// --- PNG writing: one filter-0 image, zlib-compressed, CRC-checked. ---
function crcTable(): number[] {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let v = n;
    for (let k = 0; k < 8; k++) v = v & 1 ? 0xedb88320 ^ (v >>> 1) : v >>> 1;
    table.push(v >>> 0);
  }
  return table;
}
const CRC = crcTable();

function crcOf(bytes: Buffer): number {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(kind: string, payload: Buffer): Buffer {
  const size = Buffer.alloc(4);
  size.writeUInt32BE(payload.length, 0);
  const body = Buffer.concat([Buffer.from(kind, "ascii"), payload]);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(crcOf(body), 0);
  return Buffer.concat([size, body, sum]);
}

function toPNG(pg: Page): Buffer {
  const scan = Buffer.alloc(PH * (1 + PW * 4));
  for (let y = 0; y < PH; y++) {
    scan[y * (1 + PW * 4)] = 0;
    Buffer.from(pg.buf.buffer, y * PW * 4, PW * 4).copy(scan, y * (1 + PW * 4) + 1);
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(PW, 0);
  head.writeUInt32BE(PH, 4);
  head[8] = 8; // 8 bits per channel
  head[9] = 6; // RGBA
  head[10] = 0;
  head[11] = 0;
  head[12] = 0;
  const data = deflateSync(scan, { level: 9 });
  const magic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([
    magic,
    pngChunk("IHDR", head),
    pngChunk("IDAT", data),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

// Layout constants for the front page.
const MGN = 28; // outer margin
const CW = PW - 2 * MGN; // text column width = 968

function masthead(pg: Page): void {
  pg.strMid("THE WORLD IN ONE DAY", PW / 2, MGN, 6, PAL.ink);
  pg.hRule(MGN, PW - MGN, 84, PAL.ink, 2);
  pg.strMid("FRIDAY 27 NOVEMBER 2026", PW / 2, 94, 3, PAL.red);
  pg.hRule(MGN, PW - MGN, 122, PAL.ink, 2);
  pg.hRule(MGN, PW - MGN, 127, PAL.ink, 1);
}

// The lead panel: a navy block carrying the peace story, with a white
// dove and an olive branch drawn on the right.
function peacePanel(pg: Page): void {
  const x = MGN;
  const y = 344;
  const w = CW;
  const h = 150;
  pg.box(x, y, w, h, PAL.navy);
  pg.frame(x, y, w, h, PAL.navyDeep, 2);
  // A scattering of pale stars across the left half.
  pg.speckle(x + 8, y + 8, 500, h - 16, 70, PAL.navySoft, 271828);
  pg.str("PEACE DEAL POSSIBLE", x + 24, y + 16, 3, PAL.gold);
  pg.str("PUTIN 'WOULD LIKE TO MAKE A DEAL'", x + 24, y + 52, 2, PAL.white);
  pg.str("AFTER TALKS IN CHINA; RUTTE AT MAR-A-LAGO", x + 24, y + 74, 2, PAL.white);
  pg.str("'THOUSANDS KILLED EACH MONTH'", x + 24, y + 104, 2, PAL.grey);
  // Dove: round body, swept tail, raised wing, head and gold beak.
  const dx = x + 640;
  const dy = y + 30;
  pg.disc(dx + 40, dy + 40, 26, PAL.white);
  pg.tri(dx + 14, dy + 44, dx + 44, dy + 18, dx + 52, dy + 46, PAL.white);
  pg.tri(dx + 30, dy + 34, dx + 44, dy - 6, dx + 66, dy + 26, PAL.white);
  pg.disc(dx + 66, dy + 22, 12, PAL.white);
  pg.tri(dx + 76, dy + 18, dx + 88, dy + 24, dx + 76, dy + 28, PAL.gold);
  pg.set(dx + 70, dy + 18, PAL.ink);
  pg.set(dx + 71, dy + 18, PAL.ink);
  // The olive branch it carries: a stem with three leaves.
  pg.seg(dx + 88, dy + 26, dx + 118, dy + 44, PAL.green, 3);
  pg.tri(dx + 96, dy + 30, dx + 104, dy + 22, dx + 108, dy + 34, PAL.green);
  pg.tri(dx + 106, dy + 38, dx + 114, dy + 30, dx + 118, dy + 42, PAL.green);
  pg.tri(dx + 112, dy + 46, dx + 122, dy + 40, dx + 124, dy + 52, PAL.green);
  pg.str("PEACE?", dx + 150, dy + 40, 4, PAL.gold);
}

// The Cairo picture: a burning tanker on the night highway, with a
// red toll badge in the corner.
function cairoScene(pg: Page, x: number, y: number, w: number, h: number): void {
  pg.box(x, y, w, h, PAL.night);
  pg.frame(x, y, w, h, PAL.ink, 2);
  // The fireball itself, with three tongues of flame.
  pg.disc(x + 150, y + 62, 34, PAL.orange);
  pg.disc(x + 150, y + 62, 20, PAL.flame);
  pg.tri(x + 128, y + 66, x + 140, y + 22, x + 152, y + 66, PAL.orange);
  pg.tri(x + 146, y + 66, x + 160, y + 30, x + 172, y + 66, PAL.flame);
  pg.tri(x + 112, y + 66, x + 122, y + 40, x + 134, y + 66, PAL.flame);
  // The overturned tanker: grey tank, red cab, wheels in the air.
  pg.box(x + 96, y + 78, 108, 20, PAL.grey);
  pg.box(x + 204, y + 82, 26, 16, PAL.ember);
  pg.disc(x + 118, y + 74, 6, PAL.ink);
  pg.disc(x + 182, y + 74, 6, PAL.ink);
  // The highway below, dashed centre line, two burned-out cars.
  pg.box(x, y + h - 22, w, 22, PAL.road);
  for (let lx = x + 8; lx < x + w - 8; lx += 28) {
    pg.box(lx, y + h - 12, 16, 3, PAL.gold);
  }
  pg.box(x + 18, y + h - 40, 34, 14, PAL.dusk);
  pg.box(x + 240, y + h - 40, 34, 14, PAL.dusk);
  // Smoke curling up to the right.
  pg.disc(x + 196, y + 34, 11, PAL.smoke);
  pg.disc(x + 222, y + 24, 13, PAL.smoke);
  pg.disc(x + 250, y + 16, 9, PAL.smoke);
  // The toll.
  pg.box(x + 8, y + 8, 74, 30, PAL.red);
  pg.str("31 DEAD", x + 14, y + 16, 2, PAL.white);
}

// Small pictures for the four-cell grid, each about 64 by 64.
function refineryIcon(pg: Page, x: number, y: number): void {
  pg.box(x + 8, y + 28, 10, 30, PAL.ink);
  pg.box(x + 22, y + 20, 10, 38, PAL.ink);
  pg.box(x + 36, y + 32, 10, 26, PAL.ink);
  pg.tri(x + 22, y + 20, x + 27, y + 4, x + 32, y + 20, PAL.orange);
  pg.tri(x + 24, y + 20, x + 27, y + 10, x + 30, y + 20, PAL.flame);
  pg.disc(x + 50, y + 14, 5, PAL.orange);
  pg.seg(x + 8, y + 58, x + 58, y + 58, PAL.ink, 2);
}

function atomIcon(pg: Page, x: number, y: number): void {
  pg.disc(x + 32, y + 32, 7, PAL.red);
  pg.ring(x + 32, y + 32, 20, PAL.ink, 2);
  pg.seg(x + 14, y + 18, x + 50, y + 46, PAL.ink, 2);
  pg.seg(x + 50, y + 18, x + 14, y + 46, PAL.ink, 2);
  pg.disc(x + 14, y + 18, 3, PAL.navy);
  pg.disc(x + 50, y + 46, 3, PAL.navy);
  pg.disc(x + 50, y + 18, 3, PAL.navy);
}

function virusIcon(pg: Page, x: number, y: number): void {
  const spikes: [number, number][] = [
    [32, 8], [32, 52], [10, 30], [54, 30],
    [16, 14], [48, 14], [16, 46], [48, 46],
  ];
  for (const [sx, sy] of spikes) {
    pg.seg(x + 32, y + 30, x + sx, y + sy, PAL.teal, 3);
    pg.disc(x + sx, y + sy, 3, PAL.teal);
  }
  pg.disc(x + 32, y + 30, 16, PAL.teal);
}

function stormIcon(pg: Page, x: number, y: number): void {
  pg.disc(x + 22, y + 26, 12, PAL.ink);
  pg.disc(x + 36, y + 20, 14, PAL.ink);
  pg.disc(x + 48, y + 28, 11, PAL.ink);
  pg.box(x + 12, y + 28, 44, 10, PAL.ink);
  // Rain falling in slants.
  pg.seg(x + 18, y + 44, x + 14, y + 56, PAL.navyMid, 3);
  pg.seg(x + 32, y + 44, x + 28, y + 56, PAL.navyMid, 3);
  pg.seg(x + 46, y + 44, x + 42, y + 56, PAL.navyMid, 3);
  // One bolt of lightning.
  pg.seg(x + 56, y + 8, x + 48, y + 26, PAL.gold, 3);
  pg.seg(x + 48, y + 26, x + 54, y + 26, PAL.gold, 3);
  pg.seg(x + 54, y + 26, x + 46, y + 44, PAL.gold, 3);
}

// One grid cell: icon on the left, kicker, headline and summary on
// the right. Headline takes at most two lines, summary at most two.
function cell(
  pg: Page,
  x: number,
  y: number,
  w: number,
  h: number,
  kicker: string,
  headline: string,
  summary: string,
  icon: (pg: Page, x: number, y: number) => void,
): void {
  pg.frame(x, y, w, h, PAL.ink, 1);
  icon(pg, x + 10, y + 10);
  const tx = x + 80;
  const tw = w - 80 - 12;
  pg.str(kicker, tx, y + 10, 2, PAL.red);
  let hy = y + 28;
  for (const line of pg.wrap(headline, tw, 3).slice(0, 2)) {
    pg.str(line, tx, hy, 3, PAL.ink);
    hy += 22;
  }
  let sy = y + 74;
  for (const line of pg.wrap(summary, tw, 2).slice(0, 2)) {
    pg.str(line, tx, sy, 2, PAL.ink);
    sy += 14;
  }
}

// Put the whole front page together and return its PNG bytes.
function compose(): Buffer {
  const pg = new Page();
  pg.box(0, 0, PW, PH, PAL.paper);

  masthead(pg);

  // The lead story: kicker, two-line headline, three-line summary.
  pg.str("UKRAINE  •  PEACE PUSH  •  THANKSGIVING DAY", MGN, 140, 2, PAL.red);
  pg.str("TRUMP TO PUTIN:", MGN, 162, 6, PAL.ink);
  pg.str("PULL BACK, MAKE A DEAL", MGN, 210, 6, PAL.ink);
  const lead = pg.wrap(
    "TRUMP SAYS HE TOLD PUTIN TO PULL BACK ALL MILITARY AGGRESSION IN EUROPE SO A DEAL CAN BE MADE QUICKLY. 'A COMPLETE BLOODBATH,' HE SAYS.",
    CW,
    3,
  );
  let ly = 262;
  for (const line of lead.slice(0, 3)) {
    pg.str(line, MGN, ly, 3, PAL.ink);
    ly += 27;
  }

  peacePanel(pg);
  pg.hRule(MGN, PW - MGN, 512, PAL.ink, 2);

  // The second story: picture on the left, words on the right.
  cairoScene(pg, MGN, 528, 300, 120);
  pg.str("MIDDLE EAST  •  CAIRO", MGN + 322, 532, 2, PAL.red);
  pg.str("CAIRO TANKER FIRE", MGN + 322, 552, 4, PAL.ink);
  pg.str("KILLS 31, 27 CARS BURN", MGN + 322, 582, 4, PAL.ink);
  pg.str("FUEL TANKER OVERTURNS ON THE RING ROAD;", MGN + 322, 618, 2, PAL.ink);
  pg.str("31 KILLED, 21 HURT; DRIVER DETAINED.", MGN + 322, 636, 2, PAL.ink);
  pg.hRule(MGN, PW - MGN, 664, PAL.ink, 2);

  // Four more stories in a two-by-two grid.
  const cellW = 468;
  const cellH = 106;
  const gap = 12;
  cell(
    pg, MGN, 680, cellW, cellH,
    "MIDDLE EAST  •  SAUDI",
    "HOUTHIS HIT JAZAN",
    "REFINERY HIT, 1 KILLED; PLANT HALTS; RIYADH HITS 50 SITES.",
    refineryIcon,
  );
  cell(
    pg, MGN + cellW + gap, 680, cellW, cellH,
    "KOREA  •  NUCLEAR",
    "KIM: MORE WARHEADS",
    "NORTH KOREA TO EXPAND NUCLEAR PROGRAMME, KIM SAYS.",
    atomIcon,
  );
  cell(
    pg, MGN, 680 + cellH + gap, cellW, cellH,
    "HEALTH  •  CONGO",
    "EBOLA PASSES 12,000",
    "CASES TOP 12,000; FIGHTING FORCES RESPONDERS OUT.",
    virusIcon,
  );
  cell(
    pg, MGN + cellW + gap, 680 + cellH + gap, cellW, cellH,
    "USA  •  THANKSGIVING",
    "STORMS HIT HOLIDAY",
    "RAIN, WIND AND FLOODS PLAGUE THANKSGIVING US.",
    stormIcon,
  );

  pg.hRule(MGN, PW - MGN, 918, PAL.ink, 2);

  // The rest of the day in two lines.
  pg.str("ALSO TODAY:", MGN, 932, 2, PAL.red);
  pg.str("FEDEX JET LEAVES MIAMI RUNWAY  •  DEPARDIEU TO FACE TRIAL", MGN, 952, 2, PAL.ink);
  pg.str("SOUTH KOREA RAISES RATES  •  UK WINS SWISS-STYLE EU RIGHTS", MGN, 972, 2, PAL.ink);

  // The day, named again at the foot of the page.
  pg.strMid(
    "THE WORLD IN ONE DAY  •  FRIDAY 27 NOVEMBER 2026  •  ONE DAY, ONE PICTURE",
    PW / 2,
    996,
    2,
    PAL.ink,
  );

  return toPNG(pg);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const png = compose();
writeFileSync(join(outDir, "entry.png"), png);
console.log(`wrote ${png.length} bytes to ${join(outDir, "entry.png")}`);
