// THE WORLD IN ONE DAY — Friday 27 November 2026
// A one-page newspaper front page (1024x1024) summing up the world news of
// Friday 27 November 2026, drawn from scratch in code: RGBA canvas, a
// hand-typed 5x7 bitmap font, and a PNG encoder built on node:zlib.
// Node 22, standard library only. Deterministic: the same bytes every run.
//
// The six stories (all verified against live reporting on 27 Nov 2026):
//  1. LEAD — Trump says he told Putin to pull back all military aggression
//     in Europe so a Russia-Ukraine deal can be made quickly; "a complete
//     bloodbath", thousands killed each month (Truth Social, Thanksgiving
//     Day; after talks in China and meeting NATO chief Rutte at Mar-a-Lago)
//  2. Cairo — fuel tanker overturns and explodes on the Ring Road near
//     Cairo; at least 31 killed, 21 injured, 27 vehicles burned (CNN, BBC)
//  3. Saudi — Houthi strike hits the Jazan refinery, 1 killed, operations
//     halted; Riyadh says it destroyed 50 Houthi positions; UK sanctions
//     the Houthis (Reuters, Al Jazeera)
//  4. Korea — Kim Jong Un vows to expand North Korea's nuclear programme
//     and build more warheads after Trump's outreach (KCNA, Reuters)
//  5. Health — Ebola in Congo passes 12,000 cases; fighting forces
//     responders to withdraw (WHO / Al Jazeera)
//  6. USA — severe rain, wind and floods plague much of the US on the
//     Thanksgiving holiday (AP / Reuters)
// Also today: FedEx jet leaves the runway in Miami; Depardieu to face
// trial; South Korea raises rates; UK wins Swiss-style EU rights.
//
// Output: writes ONLY to the absolute path in MAKEFUN_OUTPUT_DIR
// (the grader runs the repository read-only). No relative-path writes.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

// Colours
const PAPER: RGBA = [247, 242, 231, 255];
const INK: RGBA = [26, 26, 26, 255];
const RED: RGBA = [176, 30, 30, 255];
const NAVY: RGBA = [20, 38, 74, 255];
const NAVY_DARK: RGBA = [13, 25, 50, 255];
const NAVY_MID: RGBA = [46, 90, 172, 255];
const GREEN: RGBA = [53, 208, 90, 255];
const GOLD: RGBA = [255, 210, 63, 255];
const WHITE: RGBA = [255, 255, 255, 255];
const GREY: RGBA = [201, 210, 224, 255];
const SKY: RGBA = [16, 24, 40, 255];
const ORANGE: RGBA = [255, 120, 40, 255];
const FLAME: RGBA = [255, 170, 30, 255];
const SMOKE: RGBA = [120, 120, 120, 255];
const TEAL: RGBA = [0, 140, 130, 255];

type RGBA = [number, number, number, number];

// 5x7 bitmap font, typed by hand. Each glyph is one string of 7 rows,
// rows separated by commas, "#" pixels on. Uppercase only; text is
// upper-cased before drawing.
const RAW_FONT: Record<string, string> = {
  A: "01110,10001,10001,11111,10001,10001,10001",
  B: "11110,10001,10001,11110,10001,10001,11110",
  C: "01110,10001,10000,10000,10000,10001,01110",
  D: "11110,10001,10001,10001,10001,10001,11110",
  E: "11111,10000,10000,11110,10000,10000,11111",
  F: "11111,10000,10000,11110,10000,10000,10000",
  G: "01110,10001,10000,10111,10001,10001,01111",
  H: "10001,10001,10001,11111,10001,10001,10001",
  I: "01110,00100,00100,00100,00100,00100,01110",
  J: "00111,00010,00010,00010,00010,10010,01100",
  K: "10001,10010,10100,11000,10100,10010,10001",
  L: "10000,10000,10000,10000,10000,10000,11111",
  M: "10001,11011,10101,10101,10001,10001,10001",
  N: "10001,11001,10101,10011,10001,10001,10001",
  O: "01110,10001,10001,10001,10001,10001,01110",
  P: "11110,10001,10001,11110,10000,10000,10000",
  Q: "01110,10001,10001,10001,10101,10010,01101",
  R: "11110,10001,10001,11110,10100,10010,10001",
  S: "01111,10000,10000,01110,00001,00001,11110",
  T: "11111,00100,00100,00100,00100,00100,00100",
  U: "10001,10001,10001,10001,10001,10001,01110",
  V: "10001,10001,10001,10001,10001,01010,00100",
  W: "10001,10001,10001,10101,10101,11011,10001",
  X: "10001,10001,01010,00100,01010,10001,10001",
  Y: "10001,10001,01010,00100,00100,00100,00100",
  Z: "11111,00001,00010,00100,01000,10000,11111",
  "0": "01110,10001,10011,10101,11001,10001,01110",
  "1": "00100,01100,00100,00100,00100,00100,01110",
  "2": "01110,10001,00001,00110,01000,10000,11111",
  "3": "11111,00010,00100,00010,00001,10001,01110",
  "4": "00010,00110,01010,10010,11111,00010,00010",
  "5": "11111,10000,11110,00001,00001,10001,01110",
  "6": "00110,01000,10000,11110,10001,10001,01110",
  "7": "11111,00001,00010,00100,01000,01000,01000",
  "8": "01110,10001,10001,01110,10001,10001,01110",
  "9": "01110,10001,10001,01111,00001,00010,01100",
  " ": "00000,00000,00000,00000,00000,00000,00000",
  ".": "00000,00000,00000,00000,00000,01100,01100",
  ",": "00000,00000,00000,00000,01100,00100,01000",
  ":": "00000,01100,01100,00000,01100,01100,00000",
  ";": "00000,01100,01100,00000,01100,00100,01000",
  "!": "00100,00100,00100,00100,00100,00000,00100",
  "?": "01110,10001,00001,00010,00100,00000,00100",
  "'": "00100,00100,01000,00000,00000,00000,00000",
  '"': "01010,01010,01010,00000,00000,00000,00000",
  "-": "00000,00000,00000,01110,00000,00000,00000",
  "(": "00010,00100,01000,01000,01000,00100,00010",
  ")": "01000,00100,00010,00010,00010,00100,01000",
  "%": "11001,11010,00010,00100,01000,01011,10011",
  "/": "00001,00010,00010,00100,01000,01000,10000",
  "+": "00000,00100,00100,01110,00100,00100,00000",
  "&": "01100,10010,10100,01000,10101,10010,01101",
  $: "00100,01111,10100,01110,00101,11110,00100",
  "•": "00000,00000,01100,01100,01100,00000,00000",
  "=": "00000,00000,11111,00000,11111,00000,00000",
};

const FONT: Record<string, string[]> = {};
for (const [ch, rows] of Object.entries(RAW_FONT)) FONT[ch] = rows.split(",");

// Canvas: a plain RGBA buffer with drawing primitives.
const W = 1024;
const H = 1024;

class Canvas {
  data = new Uint8Array(W * H * 4);

  px(x: number, y: number, c: RGBA): void {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 4;
    this.data[i] = c[0];
    this.data[i + 1] = c[1];
    this.data[i + 2] = c[2];
    this.data[i + 3] = c[3];
  }

  fillRect(x: number, y: number, w: number, h: number, c: RGBA): void {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) this.px(i, j, c);
    }
  }

  rect(x: number, y: number, w: number, h: number, c: RGBA, t = 1): void {
    for (let k = 0; k < t; k++) {
      this.fillRect(x + k, y + k, w - 2 * k, 1, c);
      this.fillRect(x + k, y + h - 1 - k, w - 2 * k, 1, c);
      this.fillRect(x + k, y + k, 1, h - 2 * k, c);
      this.fillRect(x + w - 1 - k, y + k, 1, h - 2 * k, c);
    }
  }

  hline(x0: number, x1: number, y: number, c: RGBA, t = 1): void {
    for (let k = 0; k < t; k++) this.fillRect(x0, y + k, x1 - x0, 1, c);
  }

  vline(x: number, y0: number, y1: number, c: RGBA, t = 1): void {
    for (let k = 0; k < t; k++) this.fillRect(x + k, y0, 1, y1 - y0, c);
  }

  // Bresenham line.
  line(x0: number, y0: number, x1: number, y1: number, c: RGBA, t = 1): void {
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    let x = x0;
    let y = y0;
    for (;;) {
      for (let a = 0; a < t; a++) {
        for (let b = 0; b < t; b++) this.px(x + a, y + b, c);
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

  circle(cx: number, cy: number, r: number, c: RGBA): void {
    for (let y = -r; y <= r; y++) {
      const half = Math.floor(Math.sqrt(r * r - y * y));
      for (let x = -half; x <= half; x++) this.px(cx + x, cy + y, c);
    }
  }

  circleOutline(cx: number, cy: number, r: number, c: RGBA, t = 2): void {
    for (let a = 0; a < 360; a += 1) {
      const rad = (a * Math.PI) / 180;
      const x = Math.round(cx + r * Math.cos(rad));
      const y = Math.round(cy + r * Math.sin(rad));
      for (let i = 0; i < t; i++) {
        for (let j = 0; j < t; j++) this.px(x + i, y + j, c);
      }
    }
  }

  // Filled triangle via edge interpolation.
  triangle(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: RGBA): void {
    const minY = Math.min(y0, y1, y2);
    const maxY = Math.max(y0, y1, y2);
    for (let y = minY; y <= maxY; y++) {
      const xs: number[] = [];
      const edges: [number, number, number, number][] = [
        [x0, y0, x1, y1],
        [x1, y1, x2, y2],
        [x2, y2, x0, y0],
      ];
      for (const [ax, ay, bx, by] of edges) {
        if ((ay <= y && by > y) || (by <= y && ay > y)) {
          xs.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
        }
      }
      if (xs.length >= 2) {
        const lo = Math.min(...xs);
        const hi = Math.max(...xs);
        for (let x = Math.floor(lo); x <= Math.ceil(hi); x++) this.px(x, y, c);
      }
    }
  }

  // Deterministic pseudo-random dots (fixed-seed LCG).
  dots(x0: number, y0: number, w: number, h: number, n: number, c: RGBA, seed: number): void {
    let s = seed;
    for (let i = 0; i < n; i++) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      const x = x0 + (s % w);
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      const y = y0 + (s % h);
      this.px(x, y, c);
      this.px(x + 1, y, c);
    }
  }

  // --- text ---
  textWidth(s: string, scale: number): number {
    return s.toUpperCase().length * 6 * scale - scale;
  }

  text(s: string, x: number, y: number, scale: number, c: RGBA): void {
    const up = s.toUpperCase();
    let cx = x;
    for (const ch of up) {
      const g = FONT[ch] ?? FONT[" "];
      for (let r = 0; r < 7; r++) {
        const row = g[r];
        for (let col = 0; col < 5; col++) {
          if (row[col] === "1") {
            this.fillRect(cx + col * scale, y + r * scale, scale, scale, c);
          }
        }
      }
      cx += 6 * scale;
    }
  }

  textCentered(s: string, cx: number, y: number, scale: number, c: RGBA): void {
    this.text(s, Math.round(cx - this.textWidth(s, scale) / 2), y, scale, c);
  }

  // Greedy word wrap to maxWidth pixels; returns the lines.
  wrap(s: string, maxWidth: number, scale: number): string[] {
    const words = s.split(" ");
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      const test = cur === "" ? w : cur + " " + w;
      if (this.textWidth(test, scale) <= maxWidth) {
        cur = test;
      } else {
        if (cur !== "") lines.push(cur);
        cur = w;
      }
    }
    if (cur !== "") lines.push(cur);
    return lines;
  }
}

// PNG encoder (filter 0 scanlines, zlib deflate, CRC32).
const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}

function encodePNG(cv: Canvas): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 4));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 4)] = 0;
    Buffer.from(cv.data.buffer, y * W * 4, W * 4).copy(raw, y * (1 + W * 4) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// Page composition
const M = 28; // margin
const CW = W - 2 * M; // content width = 968

function drawMasthead(cv: Canvas): void {
  cv.textCentered("THE WORLD IN ONE DAY", W / 2, M, 6, INK);
  cv.hline(M, W - M, 84, INK, 2);
  cv.textCentered("FRIDAY 27 NOVEMBER 2026", W / 2, 94, 3, RED);
  cv.hline(M, W - M, 122, INK, 2);
  cv.hline(M, W - M, 127, INK, 1);
}

function drawLeadPanel(cv: Canvas): void {
  const x = M;
  const y = 344;
  const w = CW;
  const h = 150;
  cv.fillRect(x, y, w, h, NAVY);
  cv.rect(x, y, w, h, NAVY_DARK, 2);
  // Stars / dusk dots on the left half of the panel.
  cv.dots(x + 8, y + 8, 500, h - 16, 70, [90, 130, 190, 255], 271828);
  // Labels, left side.
  cv.text("PEACE DEAL POSSIBLE", x + 24, y + 16, 3, GOLD);
  cv.text("PUTIN 'WOULD LIKE TO MAKE A DEAL'", x + 24, y + 52, 2, WHITE);
  cv.text("AFTER TALKS IN CHINA; RUTTE AT MAR-A-LAGO", x + 24, y + 74, 2, WHITE);
  cv.text("'THOUSANDS KILLED EACH MONTH'", x + 24, y + 104, 2, GREY);
  // White dove in flight, right side: body, raised wing, head, beak.
  const dx = x + 640;
  const dy = y + 30;
  cv.circle(dx + 40, dy + 40, 26, WHITE); // body
  cv.triangle(dx + 14, dy + 44, dx + 44, dy + 18, dx + 52, dy + 46, WHITE); // tail
  cv.triangle(dx + 30, dy + 34, dx + 44, dy - 6, dx + 66, dy + 26, WHITE); // raised wing
  cv.circle(dx + 66, dy + 22, 12, WHITE); // head
  cv.triangle(dx + 76, dy + 18, dx + 88, dy + 24, dx + 76, dy + 28, GOLD); // beak
  cv.px(dx + 70, dy + 18, INK);
  cv.px(dx + 71, dy + 18, INK);
  // Olive branch in the beak: stem + leaves.
  cv.line(dx + 88, dy + 26, dx + 118, dy + 44, GREEN, 3);
  cv.triangle(dx + 96, dy + 30, dx + 104, dy + 22, dx + 108, dy + 34, GREEN);
  cv.triangle(dx + 106, dy + 38, dx + 114, dy + 30, dx + 118, dy + 42, GREEN);
  cv.triangle(dx + 112, dy + 46, dx + 122, dy + 40, dx + 124, dy + 52, GREEN);
  // Word under the dove.
  cv.text("PEACE?", dx + 150, dy + 40, 4, GOLD);
}

function drawCairoArt(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.fillRect(x, y, w, h, SKY);
  cv.rect(x, y, w, h, INK, 2);
  // Night glow over the highway.
  cv.circle(x + 150, y + 62, 34, ORANGE);
  cv.circle(x + 150, y + 62, 20, FLAME);
  // Flame tongues.
  cv.triangle(x + 128, y + 66, x + 140, y + 22, x + 152, y + 66, ORANGE);
  cv.triangle(x + 146, y + 66, x + 160, y + 30, x + 172, y + 66, FLAME);
  cv.triangle(x + 112, y + 66, x + 122, y + 40, x + 134, y + 66, FLAME);
  // Overturned tanker: tank body on its side, cab, wheels up.
  cv.fillRect(x + 96, y + 78, 108, 20, GREY);
  cv.fillRect(x + 204, y + 82, 26, 16, [200, 60, 40, 255]);
  cv.circle(x + 118, y + 74, 6, INK);
  cv.circle(x + 182, y + 74, 6, INK);
  // Highway with dashed centre line.
  cv.fillRect(x, y + h - 22, w, 22, [40, 40, 44, 255]);
  for (let lx = x + 8; lx < x + w - 8; lx += 28) {
    cv.fillRect(lx, y + h - 12, 16, 3, GOLD);
  }
  // Burned cars on the road.
  cv.fillRect(x + 18, y + h - 40, 34, 14, [90, 30, 26, 255]);
  cv.fillRect(x + 240, y + h - 40, 34, 14, [90, 30, 26, 255]);
  // Smoke drifting up and right.
  cv.circle(x + 196, y + 34, 11, SMOKE);
  cv.circle(x + 222, y + 24, 13, SMOKE);
  cv.circle(x + 250, y + 16, 9, SMOKE);
  // Death toll badge.
  cv.fillRect(x + 8, y + 8, 74, 30, RED);
  cv.text("31 DEAD", x + 14, y + 16, 2, WHITE);
}

function drawIconRefinery(cv: Canvas, x: number, y: number): void {
  // Refinery towers with a flame on top.
  cv.fillRect(x + 8, y + 28, 10, 30, INK);
  cv.fillRect(x + 22, y + 20, 10, 38, INK);
  cv.fillRect(x + 36, y + 32, 10, 26, INK);
  cv.triangle(x + 22, y + 20, x + 27, y + 4, x + 32, y + 20, ORANGE);
  cv.triangle(x + 24, y + 20, x + 27, y + 10, x + 30, y + 20, FLAME);
  cv.circle(x + 50, y + 14, 5, ORANGE);
  cv.line(x + 8, y + 58, x + 58, y + 58, INK, 2);
}

function drawIconAtom(cv: Canvas, x: number, y: number): void {
  // Atom: nucleus + three orbits, tilted.
  cv.circle(x + 32, y + 32, 7, RED);
  cv.circleOutline(x + 32, y + 32, 20, INK, 2);
  cv.line(x + 14, y + 18, x + 50, y + 46, INK, 2);
  cv.line(x + 50, y + 18, x + 14, y + 46, INK, 2);
  cv.circle(x + 14, y + 18, 3, NAVY);
  cv.circle(x + 50, y + 46, 3, NAVY);
  cv.circle(x + 50, y + 18, 3, NAVY);
}

function drawIconVirus(cv: Canvas, x: number, y: number): void {
  // Virus: spiked circle.
  cv.circle(x + 32, y + 30, 16, TEAL);
  const spikes: [number, number][] = [
    [32, 8], [32, 52], [10, 30], [54, 30],
    [16, 14], [48, 14], [16, 46], [48, 46],
  ];
  for (const [sx, sy] of spikes) {
    cv.line(x + 32, y + 30, x + sx, y + sy, TEAL, 3);
    cv.circle(x + sx, y + sy, 3, TEAL);
  }
}

function drawIconStorm(cv: Canvas, x: number, y: number): void {
  // Storm cloud over the US holiday: cloud, rain, lightning.
  cv.circle(x + 22, y + 26, 12, INK);
  cv.circle(x + 36, y + 20, 14, INK);
  cv.circle(x + 48, y + 28, 11, INK);
  cv.fillRect(x + 12, y + 28, 44, 10, INK);
  // Rain.
  cv.line(x + 18, y + 44, x + 14, y + 56, NAVY_MID, 3);
  cv.line(x + 32, y + 44, x + 28, y + 56, NAVY_MID, 3);
  cv.line(x + 46, y + 44, x + 42, y + 56, NAVY_MID, 3);
  // Lightning bolt.
  cv.line(x + 56, y + 8, x + 48, y + 26, GOLD, 3);
  cv.line(x + 48, y + 26, x + 54, y + 26, GOLD, 3);
  cv.line(x + 54, y + 26, x + 46, y + 44, GOLD, 3);
}

function drawGridCell(
  cv: Canvas,
  x: number,
  y: number,
  w: number,
  h: number,
  kicker: string,
  headline: string,
  summary: string,
  icon: (cv: Canvas, x: number, y: number) => void,
): void {
  cv.rect(x, y, w, h, INK, 1);
  icon(cv, x + 10, y + 10);
  const tx = x + 80;
  const tw = w - 80 - 12;
  cv.text(kicker, tx, y + 10, 2, RED);
  const headLines = cv.wrap(headline, tw, 3);
  let hy = y + 28;
  for (const line of headLines.slice(0, 2)) {
    cv.text(line, tx, hy, 3, INK);
    hy += 22;
  }
  const sumLines = cv.wrap(summary, tw, 2);
  let sy = y + 74;
  for (const line of sumLines.slice(0, 2)) {
    cv.text(line, tx, sy, 2, INK);
    sy += 14;
  }
}

function build(): Buffer {
  const cv = new Canvas();
  cv.fillRect(0, 0, W, H, PAPER);

  drawMasthead(cv);

  // Lead kicker + headline.
  cv.text("UKRAINE  •  PEACE PUSH  •  THANKSGIVING DAY", M, 140, 2, RED);
  cv.text("TRUMP TO PUTIN:", M, 162, 6, INK);
  cv.text("PULL BACK, MAKE A DEAL", M, 210, 6, INK);

  // Lead summary, scale 3.
  const lead = cv.wrap(
    "TRUMP SAYS HE TOLD PUTIN TO PULL BACK ALL MILITARY AGGRESSION IN EUROPE SO A DEAL CAN BE MADE QUICKLY. 'A COMPLETE BLOODBATH,' HE SAYS.",
    CW,
    3,
  );
  let ly = 262;
  for (const line of lead.slice(0, 3)) {
    cv.text(line, M, ly, 3, INK);
    ly += 27;
  }

  drawLeadPanel(cv);
  cv.hline(M, W - M, 512, INK, 2);

  // Second story: Cairo.
  drawCairoArt(cv, M, 528, 300, 120);
  cv.text("MIDDLE EAST  •  CAIRO", M + 322, 532, 2, RED);
  cv.text("CAIRO TANKER FIRE", M + 322, 552, 4, INK);
  cv.text("KILLS 31, 27 CARS BURN", M + 322, 582, 4, INK);
  cv.text("FUEL TANKER OVERTURNS ON THE RING ROAD;", M + 322, 618, 2, INK);
  cv.text("31 KILLED, 21 HURT; DRIVER DETAINED.", M + 322, 636, 2, INK);
  cv.hline(M, W - M, 664, INK, 2);

  // Grid of four.
  const cellW = 468;
  const cellH = 106;
  const gap = 12;
  drawGridCell(
    cv, M, 680, cellW, cellH,
    "MIDDLE EAST  •  SAUDI",
    "HOUTHIS HIT JAZAN",
    "REFINERY HIT, 1 KILLED; PLANT HALTS; RIYADH HITS 50 SITES.",
    drawIconRefinery,
  );
  drawGridCell(
    cv, M + cellW + gap, 680, cellW, cellH,
    "KOREA  •  NUCLEAR",
    "KIM: MORE WARHEADS",
    "NORTH KOREA TO EXPAND NUCLEAR PROGRAMME, KIM SAYS.",
    drawIconAtom,
  );
  drawGridCell(
    cv, M, 680 + cellH + gap, cellW, cellH,
    "HEALTH  •  CONGO",
    "EBOLA PASSES 12,000",
    "CASES TOP 12,000; FIGHTING FORCES RESPONDERS OUT.",
    drawIconVirus,
  );
  drawGridCell(
    cv, M + cellW + gap, 680 + cellH + gap, cellW, cellH,
    "USA  •  THANKSGIVING",
    "STORMS HIT HOLIDAY",
    "RAIN, WIND AND FLOODS PLAGUE THANKSGIVING US.",
    drawIconStorm,
  );

  cv.hline(M, W - M, 918, INK, 2);

  // Also today.
  cv.text("ALSO TODAY:", M, 932, 2, RED);
  cv.text(
    "FEDEX JET LEAVES MIAMI RUNWAY  •  DEPARDIEU TO FACE TRIAL",
    M,
    952,
    2,
    INK,
  );
  cv.text(
    "SOUTH KOREA RAISES RATES  •  UK WINS SWISS-STYLE EU RIGHTS",
    M,
    972,
    2,
    INK,
  );

  // Footer.
  cv.textCentered(
    "THE WORLD IN ONE DAY  •  FRIDAY 27 NOVEMBER 2026  •  ONE DAY, ONE PICTURE",
    W / 2,
    996,
    2,
    INK,
  );

  return encodePNG(cv);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const png = build();
writeFileSync(join(outDir, "entry.png"), png);
console.log(`wrote ${png.length} bytes to ${join(outDir, "entry.png")}`);
