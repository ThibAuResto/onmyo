import { ART_PALETTE as P } from '../../../data/palette';
import {
  DESK,
  NOTEBOOK,
  NOTEBOOK_EDGE,
  OPEN_NOTEBOOK,
  type Cover,
  type HouseCover,
} from '../../../data/ui/notebookArt';
import { hash, noise } from './noise';
import { blend, createBitmap, parseHex, type Bitmap, type Rgb } from './pixels';
import { ramp, type Ramp } from './sculpt';

/** The notebooks that hold the games (#582): bound the old way, a thread through the cover. */

const INK = parseHex(P.ink);
const LIGHT = parseHex(P.white);
const PAPER = ramp(...P.washi);
const GOLD = ramp(...P.gold);
const at = (colors: Ramp, i: number): Rgb =>
  colors[Math.max(0, Math.min(colors.length - 1, i))] ?? INK;

/** Cloth, darkest first: the body is the third. */
const CLOTH: Readonly<Record<Cover, Ramp>> = {
  ardemont: ramp('#5a1410', '#751a14', '#8c1c13', '#a52a1b', '#c23b22'),
  sagemer: ramp('#123549', '#1b4a63', '#24607e', '#2d6f8e', '#4a93b3'),
  sylvegarde: ramp('#152a26', '#1f3a2b', '#2a4c33', '#2f5a3a', '#4f8a4b'),
  plain: ramp('#121428', '#1b1f3b', '#242a50', '#2a3160', '#3d4a8a'),
  blank: ramp('#8f7a52', '#b09a6c', '#c9b48a', '#d8c59c', '#e6d6b3'),
  damaged: ramp('#2b2b30', '#3a3a41', '#4a4a52', '#5b5b64', '#75757f'),
};

/** How much a pattern lifts the cloth at a point: 1 on its lines. One per brotherhood. */
type Motif = (x: number, y: number) => number;

/** Scales of waves, one row behind the other. */
const waves: Motif = (x, y) => {
  const [w, h] = [24, 7];
  // The nearest row in front covers those behind.
  for (let row = Math.ceil(y / h) + 1; row >= Math.floor(y / h) - 1; row--) {
    const shift = row % 2 === 0 ? 0 : w / 2;
    const cx = Math.round((x - shift) / w) * w + shift;
    const d = Math.hypot(x - cx, (y - row * h) * 1.05);
    if (y <= row * h && d < w / 2)
      return [11.2, 7.4, 3.6].some((r) => Math.abs(d - r) < 0.6) ? 1 : 0;
  }
  return 0;
};

/** Hemp leaves: six-pointed stars that grow straight. */
const leaves: Motif = (x, y) => {
  const [w, h] = [28, 16];
  const [u, v] = [((x % w) + w) % w, ((y % (2 * h)) + 2 * h) % (2 * h)];
  const near = (ax: number, ay: number, bx: number, by: number): boolean => {
    const [dx, dy] = [bx - ax, by - ay];
    const t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(u - ax - t * dx, v - ay - t * dy) < 0.55;
  };
  const star = (cx: number, cy: number): boolean =>
    near(cx, cy - h, cx, cy + h) ||
    near(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2) ||
    near(cx - w / 2, cy + h / 2, cx + w / 2, cy - h / 2) ||
    near(cx, cy - h, cx + w / 2, cy - h / 2) ||
    near(cx, cy - h, cx - w / 2, cy - h / 2) ||
    near(cx, cy + h, cx + w / 2, cy + h / 2) ||
    near(cx, cy + h, cx - w / 2, cy + h / 2);
  return star(w / 2, h) || star(0, 0) || star(w, 0) || star(0, 2 * h) || star(w, 2 * h) ? 1 : 0;
};

/** Small flames in staggered rows, each with its heart. */
const flames: Motif = (x, y) => {
  const [w, h] = [22, 22];
  const row = Math.floor(y / h);
  const u = ((((x + (row % 2) * (w / 2)) % w) + w) % w) - w / 2;
  const v = (((y % h) + h) % h) - 3;
  const half = (top: number, tall: number, wide: number): number => {
    const t = (v - top) / tall;
    return t < 0 || t > 1 ? -1 : wide * Math.sin(Math.PI * Math.min(1, t ** 1.7 * 0.94 + 0.02));
  };
  const lean = Math.sin(v * 0.5) * (1 - v / 16) * 1.8;
  const [out, heart] = [half(0, 16, 5.6), half(7, 8, 2.2)];
  const d = Math.abs(u - lean);
  if (out >= 0 && Math.abs(d - out) < 0.8) return 1;
  return heart > 0 && d < heart ? 1 : 0;
};

/** Crescents and dots, like a night with its stars. */
const moons: Motif = (x, y) => {
  const [w, h] = [26, 24];
  const row = Math.floor(y / h);
  const u = ((((x + (row % 2) * (w / 2)) % w) + w) % w) - w / 2;
  const v = (((y % h) + h) % h) - h / 2;
  if (Math.hypot(u, v) < 5.2 && Math.hypot(u - 2.8, v + 1.4) > 4.4) return 1;
  return Math.abs(u) > w / 2 - 1 && Math.abs(v) < 1 ? 1 : 0;
};

const MOTIFS: Readonly<Record<Cover, Motif | null>> = {
  ardemont: flames,
  sagemer: waves,
  sylvegarde: leaves,
  plain: moons,
  blank: null,
  damaged: null,
};

/** What is drawn on, with the few strokes a book takes. */
class Sheet {
  readonly image: Bitmap;
  constructor(width: number, height: number) {
    this.image = createBitmap(width, height);
  }
  set(x: number, y: number, color: Rgb): void {
    blend(this.image, x, y, color, 1);
  }
  box(x: number, y: number, w: number, h: number, color: (x: number, y: number) => Rgb | null) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const rgb = color(i, j);
        if (rgb !== null) this.set(x + i, y + j, rgb);
      }
    }
  }
  shade(x: number, y: number, w: number, h: number, k: (x: number, y: number) => number): void {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) blend(this.image, x + i, y + j, INK, k(i, j));
    }
  }
}

/** Is the point inside a box whose corners are worn off? */
const worn = (x: number, y: number, w: number, h: number, r: number): boolean => {
  const dx = Math.max(r - x - 0.5, x + 0.5 - (w - r), 0);
  const dy = Math.max(r - y - 0.5, y + 0.5 - (h - r), 0);
  return Math.hypot(dx, dy) <= r;
};

/** The pages' edge under the cover: thin lines, never quite even. */
function pages(s: Sheet, x: number, y: number, w: number, h: number): void {
  const { edge } = NOTEBOOK;
  const tone = (along: number, deep: number): Rgb => {
    const wave = noise(along, 0, 30, 5) > 0.55 ? 1 : 0;
    if (deep === edge - 1) return at(PAPER, 2);
    return (deep + wave) % 2 === 0 ? LIGHT : at(PAPER, hash(along >> 2, deep, 6) > 0.8 ? 2 : 1);
  };
  s.box(x + 2, y + h, w - 2, edge, (i, j) => (i > w - 5 && j > edge - 2 ? null : tone(i, j)));
  s.box(x + w, y + 3, edge, h + edge - 4, (i, j) =>
    j >= h - 3 && i < j - h + 3 ? null : tone(j, i),
  );
}

function cloth(s: Sheet, cover: Cover, x: number, y: number, w: number, h: number): void {
  const colors = CLOTH[cover];
  const motif = MOTIFS[cover];
  const paper = cover === 'blank';
  s.box(x, y, w, h, (i, j) => {
    if (!worn(i, j, w, h, 3)) return null;
    // Woven: threads across, thicker here and there. Paper has fibres instead.
    const slub = noise(i, j * 7, paper ? 5 : 9, 21);
    const thread = (i + j) % 2 === 0 ? 0.08 : 0;
    const light = 0.35 - (i / w) * 0.28 - (j / h) * 0.28;
    const tone = 2 + light + (slub - 0.5) * (paper ? 1.5 : 0.9) + thread;
    const lifted = motif !== null && motif(i - 30, j - 6) > 0 ? 1.3 : 0;
    const old = cover === 'damaged' ? (noise(i, j, 26, 31) > 0.56 ? -1.1 : 0) : 0;
    return at(colors, Math.round(tone + lifted + old));
  });
  // The rim: lit along the top and the left, its hem turned in on the others.
  s.box(x, y, w, h, (i, j) => {
    if (!worn(i, j, w, h, 3)) return null;
    const inner = worn(i - 1, j - 1, w - 2, h - 2, 2);
    if (inner) return null;
    return i + j < (w + h) / 2 ? at(colors, 4) : at(colors, 0);
  });
  // Corners rubbed by years of sleeves.
  for (const [cx, cy] of [
    [w - 1, 0],
    [w - 1, h - 1],
  ] as const) {
    s.box(x, y, w, h, (i, j) => {
      const d = Math.hypot(i - cx, j - cy) + hash(i, j, 41) * 4;
      return worn(i, j, w, h, 3) && d < 8 && hash(i, j, 42) > 0.35 ? at(colors, 4) : null;
    });
  }
}

/** The binding: a strip of darker cloth, corner pieces, and the thread through four holes. */
function binding(s: Sheet, cover: Cover, x: number, y: number, h: number): void {
  const { spine, holes } = NOTEBOOK;
  const colors = CLOTH[cover];
  s.shade(x, y + 1, spine, h - 2, (i, j) => (worn(i, j + 1, 400, h, 3) ? 0.2 : 0));
  s.shade(x + spine, y + 1, 3, h - 2, (i) => 0.34 - i * 0.11);
  s.box(x + spine + 3, y + 1, 1, h - 2, () => at(colors, 3));
  // Corner pieces of brocade.
  const brocade = cover === 'damaged' ? CLOTH.damaged : cover === 'blank' ? CLOTH.ardemont : GOLD;
  for (const top of [0, h - 15]) {
    s.box(x, y + top, spine, 15, (i, j) => {
      if (!worn(i, j + top, 400, h, 3)) return null;
      const check = (Math.floor(i / 3) + Math.floor(j / 3)) % 2;
      const edge = i === spine - 1 || (top === 0 ? j === 14 : j === 0);
      if (cover === 'blank' || cover === 'damaged') return at(brocade, edge ? 0 : 1 + check);
      return at(brocade, edge ? 2 : check === 0 ? 1 : 0);
    });
  }
  // The thread: two strands, lit on top, its shade on the cloth.
  const strand = (px: number, py: number, across: boolean, n: number): void => {
    const [dx, dy] = across ? [0, 1] : [1, 0];
    const twist = n % 4 === 3 ? 1 : 0;
    s.set(px, py, twist === 1 ? at(PAPER, 1) : LIGHT);
    s.set(px + dx, py + dy, at(PAPER, twist === 1 ? 2 : 1));
    blend(s.image, px + 2 * dx, py + 2 * dy, INK, 0.45);
  };
  const line = x + spine - 9;
  for (let j = 5; j < h - 5; j++) strand(line, y + j, false, j);
  for (const hole of holes) {
    const j = Math.round(hole * h);
    for (let i = 0; i < spine - 8; i++) strand(x + i, y + j, true, i);
    // The thread goes down through the hole.
    s.box(line - 1, y + j - 1, 4, 4, (i, k) =>
      (i === 0 || i === 3) && (k === 0 || k === 3) ? null : INK,
    );
    s.set(line, y + j, LIGHT);
    s.set(line + 1, y + j + 1, at(PAPER, 2));
  }
}

/** A piece of paper pasted on the cover, its edges torn by hand. */
function slip(
  s: Sheet,
  r: { x: number; y: number; width: number; height: number },
  rule: Rgb,
): void {
  const { x, y, width: w, height: h } = r;
  const rough = (n: number, seed: number): number => (hash(n >> 1, seed, 51) > 0.68 ? 1 : 0);
  const on = (i: number, j: number): boolean =>
    i >= rough(j, 1) && i < w - rough(j, 2) && j >= rough(i, 3) && j < h - rough(i, 4);
  s.shade(x + 1, y + 2, w, h, (i, j) => (on(i, j) ? 0.4 : 0));
  s.box(x, y, w, h, (i, j) => {
    if (!on(i, j)) return null;
    const fibre = noise(i * 2, j, 5, 52) > 0.78 || hash(i, j, 53) > 0.985;
    const edge = !on(i + 1, j) || !on(i, j + 1);
    return edge ? at(PAPER, 2) : fibre ? at(PAPER, 1) : at(PAPER, 0);
  });
  // A brushed frame, thin and broken in places.
  s.box(x + 3, y + 3, w - 6, h - 6, (i, j) => {
    const edge = i === 0 || j === 0 || i === w - 7 || j === h - 7;
    return edge && hash(i, j, 54) > 0.08 ? rule : null;
  });
}

/** The painted card: night over the island, for the player to stand on. Its rim is gold. */
function card(s: Sheet, night: boolean): void {
  const { x, y, width: w, height: h } = NOTEBOOK.card;
  s.shade(x + 2, y + 3, w, h, () => 0.42);
  s.box(x, y, w, h, (i, j) => {
    const edge = Math.min(i, j, w - 1 - i, h - 1 - j);
    if (edge === 0) return at(GOLD, i + j < (w + h) / 2 ? 0 : 2);
    if (edge === 1) return at(GOLD, i + j < (w + h) / 2 ? 1 : 2);
    if (edge < 4) return edge === 3 ? at(PAPER, 2) : LIGHT;
    return null;
  });
  const [iw, ih] = [w - 8, h - 8];
  const sky = night
    ? ramp('#1b1f3b', '#222853', '#2a3160', '#34407c', '#3d4a8a')
    : ramp('#3a3a41', '#4a4a52', '#5b5b64', '#66666f', '#75757f');
  s.box(x + 4, y + 4, iw, ih, (i, j) => {
    const moon = Math.hypot(i - iw * 0.74, j - ih * 0.24);
    if (night && moon < 9) return at(GOLD, moon < 7.4 && noise(i, j, 5, 61) < 0.62 ? 0 : 1);
    const t = (j / ih) * 5.4 + ((i + j) % 2) * 0.35 + (moon < 15 ? 0.9 : 0);
    const hill = ih * 0.66 - noise(i, 0, 22, 62) * 13 - noise(i, 0, 6, 63) * 2;
    if (j > ih * 0.79 + noise(i, 0, 9, 64) * 2) {
      const grass = ramp(P.green[0], '#25472f', P.green[1]);
      return night ? at(grass, Math.floor(noise(i, j * 2, 4, 65) * 3)) : at(sky, 0);
    }
    if (j > hill) return at(sky, j < hill + 1 ? 1 : 0);
    if (night && hash(i, j, 66) > 0.991 && j < ih * 0.5) return LIGHT;
    return at(sky, Math.floor(t));
  });
}

/** A ribbon between the pages, hanging under the book, with its knot and fringe. */
function ribbon(s: Sheet, x: number, y: number): void {
  const red = ramp(...P.vermilion);
  for (let j = 0; j < 17; j++) {
    const sway = Math.round(Math.sin(j / 5) * 1.4);
    for (let i = 0; i < 3; i++) s.set(x + sway + i, y + j, at(red, i === 0 ? 2 : i === 1 ? 1 : 0));
  }
  s.box(x - 2, y + 15, 6, 4, (i, j) => at(GOLD, i < 2 && j < 2 ? 0 : i > 4 || j === 3 ? 2 : 1));
  s.box(x - 2, y + 19, 6, 8, (i, j) =>
    j === 7 && i % 2 === 1 ? null : at(red, i % 3 === 1 ? 2 : i % 2),
  );
}

/** Water got in: a stain, a tear, and nothing left to read. */
function ruin(s: Sheet, x: number, y: number, w: number, h: number): void {
  s.shade(x, y, w, h, (i, j) => {
    const d = Math.hypot((i - w * 0.7) / 46, (j - h * 0.78) / 40) + noise(i, j, 14, 71) * 0.5;
    return worn(i, j, w, h, 3) ? (d < 1 ? 0.24 : d < 1.06 ? 0.42 : 0) : 0;
  });
}

/** A cord round the new book, tied with a bow: nobody has opened it. */
function cord(s: Sheet, x: number, y: number, w: number, h: number): void {
  const red = ramp(...P.vermilion);
  const cx = x + NOTEBOOK.spine + Math.round((w - NOTEBOOK.spine) / 2);
  const cy = y + NOTEBOOK.card.y - NOTEBOOK.cover.y + Math.round(NOTEBOOK.card.height / 2);
  const wide = (px: number, py: number, n: number, down: boolean): void => {
    for (let k = 0; k < 4; k++) {
      const tone = k === 0 ? 2 : (n + k) % 5 === 0 ? 2 : k === 3 ? 0 : 1;
      s.set(down ? px + k : px, down ? py : py + k, at(red, tone));
    }
    blend(s.image, down ? px + 4 : px, down ? py : py + 4, INK, 0.4);
  };
  for (let j = 0; j < h; j++) wide(cx - 2, y + j, j, true);
  for (let i = 0; i < w; i++) wide(x + i, cy - 2, i, false);
  const loop = (side: number): void => {
    // A ring lying on its side, wider at its far end, lit from above.
    for (let j = -12; j <= 8; j++) {
      for (let i = 0; i <= 28; i++) {
        const wide = 4 + i * 0.28;
        const d = Math.hypot((i - 14) / 14, (j + 3 + i * 0.06) / wide);
        if (d > 1 || d < 0.52) continue;
        const tone = d > 0.88 && j > -3 ? 0 : j < -3 - wide * 0.4 || d < 0.6 ? 2 : 1;
        s.set(cx + side * i, cy + j, at(red, tone));
      }
    }
  };
  for (const side of [-1, 1]) {
    loop(side);
    for (let j = 0; j < 26; j++) {
      const px = cx + side * Math.round(2 + j * 0.46 + Math.sin(j / 6));
      for (let k = 0; k < 4; k++)
        s.set(px + k - 2, cy + 2 + j, at(red, k === 0 ? 2 : k === 3 ? 0 : 1));
      blend(s.image, px + 2, cy + 3 + j, INK, 0.4);
    }
  }
  s.box(cx - 4, cy - 4, 9, 8, (i, j) =>
    worn(i, j, 9, 8, 3) ? at(red, i + j < 6 ? 2 : i + j > 11 ? 0 : 1) : null,
  );
}

/** One notebook, closed, seen from a little above: what stands on it is drawn in the game. */
export function notebookImage(cover: Cover): Bitmap {
  const { width, height, cover: box, edge, label } = NOTEBOOK;
  const s = new Sheet(width, height);
  const { x, y, width: w, height: h } = box;
  // The back cover, longer than the pages, then the pages, then the front.
  s.box(x + 2, y + 3, w + edge, h + edge, (i, j) =>
    worn(i, j, w + edge, h + edge, 3) ? at(CLOTH[cover], i + j > (w + h) * 0.9 ? 0 : 1) : null,
  );
  if (cover !== 'blank') ribbon(s, x + w - 26, y + h + edge);
  pages(s, x, y, w, h);
  cloth(s, cover, x, y, w, h);
  binding(s, cover, x, y, h);
  if (cover === 'damaged') ruin(s, x, y, w, h);
  if (cover === 'blank') cord(s, x, y, w, h);
  else card(s, cover !== 'damaged');
  slip(
    s,
    label,
    cover === 'damaged'
      ? parseHex(P.stone[2])
      : at(CLOTH[cover === 'blank' ? 'ardemont' : cover], 2),
  );
  return inked(s.image);
}

/** A page to write on: its fibres barely show. */
function paperAt(x: number, y: number): Rgb {
  const fibre = noise(x * 2, y, 5, 92) > 0.84 || hash(x, y, 93) > 0.992;
  const [page, grain] = [at(PAPER, 0), at(PAPER, 1)];
  const k = fibre ? 0.45 : 0;
  return [0, 1, 2].map((c) => Math.round((page[c] ?? 0) * (1 - k) + (grain[c] ?? 0) * k)) as [
    number,
    number,
    number,
  ];
}

/** The notebook open wide: its cover shows round the pages, that rise a little towards the thread. */
export function openNotebookImage(cover: HouseCover): Bitmap {
  const { width, height, pages: p, page } = OPEN_NOTEBOOK;
  const s = new Sheet(width, height);
  cloth(s, cover, 1, 1, width - 2, height - 2);
  // The pages under those read: a few on each side, never quite even.
  const under = 4;
  s.box(p.x - under, p.y, p.width + 2 * under, p.height + under, (i, j) => {
    const side = Math.max(under - i, i - (p.width + under) + 1, 0);
    const deep = Math.max(side, j - p.height + 1);
    if (deep <= 0) return null;
    if (deep === under || (side > 0 && j < side)) return at(PAPER, 2);
    const wave = noise(side > 0 ? j : i, 0, 34, 91) > 0.55 ? 1 : 0;
    return (deep + wave) % 2 === 0 ? LIGHT : at(PAPER, 1);
  });
  s.box(p.x, p.y, p.width, p.height, (i, j) => {
    // How far from the fold, and how much the page bends down to it.
    const away = i < page ? page - 1 - i : i - page;
    const dip = Math.round(4 * Math.exp(-away / 9));
    if (j < dip) return at(CLOTH[cover], 0);
    return paperAt(i, j);
  });
  // The shade of the fold, then the light where the page turns up again.
  s.shade(p.x, p.y, p.width, p.height, (i) => {
    const away = i < page ? page - 1 - i : i - page;
    if (away === 0) return 0.5;
    return away < 30 ? 0.3 * (1 - away / 30) ** 1.6 : 0;
  });
  // Old pages are darker at their rim.
  s.shade(p.x, p.y, p.width, p.height, (i, j) => {
    const rim = Math.min(i, p.width - 1 - i, j, p.height - 1 - j) + noise(i, j, 18, 94) * 7;
    return rim < 7 ? 0.05 : 0;
  });
  // The thread that sews them, seen in the fold.
  const fold = p.x + page;
  for (const hole of NOTEBOOK.holes) {
    const top = p.y + Math.round(hole * (p.height - 44));
    for (let j = 0; j < 30; j++) {
      const twist = j % 4 === 3;
      s.set(fold - 1, top + j, twist ? at(PAPER, 1) : LIGHT);
      s.set(fold, top + j, at(PAPER, twist ? 2 : 1));
      blend(s.image, fold + 1, top + j, INK, 0.3);
    }
  }
  return inked(s.image);
}

/** The edge of its cover, its pages, then the one in sight, all the way down the screen. */
export function notebookEdgeImage(cover: HouseCover): Bitmap {
  const { width, height, cover: w } = NOTEBOOK_EDGE;
  const s = new Sheet(width, height);
  const colors = CLOTH[cover];
  const motif = MOTIFS[cover];
  s.box(0, 0, width, height, (i, j) => {
    if (i >= w) return paperAt(i, j);
    if (i === 0 || i === w - 5) return INK;
    if (i > w - 5) {
      const wave = noise(j, 0, 34, 95) > 0.55 ? 1 : 0;
      return (i + wave) % 2 === 0 ? LIGHT : at(PAPER, 2);
    }
    if (i === 1) return at(colors, 4);
    const slub = noise(i, j * 7, 9, 96);
    const lifted = motif !== null && motif(i + 4, j) > 0 ? 1.3 : 0;
    return at(colors, Math.round(2 + (slub - 0.5) * 0.9 + lifted - (i > w - 8 ? 1 : 0)));
  });
  // The page rises from the one before.
  s.shade(w, 0, 8, height, (i) => 0.16 * (1 - i / 8));
  return s.image;
}

/** The ink line round the whole book. */
function inked(image: Bitmap): Bitmap {
  const { width, height, data } = image;
  const solid = (x: number, y: number): boolean =>
    x >= 0 && y >= 0 && x < width && y < height && (data[(y * width + x) * 4 + 3] ?? 0) > 0;
  const edge: [number, number][] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (solid(x, y)) continue;
      if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))
        edge.push([x, y]);
    }
  }
  for (const [x, y] of edge) blend(image, x, y, INK, 1);
  return image;
}

/**
 * The low table they lie on, seen from above at night: planks, a lamp out of
 * sight that lights the middle, an ink stone, a brush, petals blown in.
 */
export function deskImage(): Bitmap {
  const { width, height, plank } = DESK;
  const s = new Sheet(width, height);
  const wood = ramp('#1f120c', P.lines.wood, P.wood[0], '#4a2e1d', '#58371f', P.wood[1]);
  s.box(0, 0, width, height, (x, y) => {
    const row = Math.floor(y / plank);
    const v = y % plank;
    const shift = hash(row, 3, 81) * 400;
    const joint = (x + shift) % 330;
    if (v === 0 || joint < 1) return at(wood, 0);
    if (v === 1 || joint < 2) return at(wood, 1);
    // The grain runs along the plank, and bends round the knots.
    const board = Math.floor((x + shift) / 330) + row * 7;
    const kx = ((x + shift) % 330) - 60 - hash(board, 1, 82) * 210;
    const ky = v - 8 - hash(board, 2, 82) * (plank - 16);
    const knot = Math.hypot(kx / 2.6, ky);
    const bend = 9 * Math.exp(-knot / 9) * Math.sign(ky || 1);
    const grain = noise(x * 0.16, (v + bend) * 2.1, 5, 83 + board);
    const fine = noise(x * 0.5, y * 3, 3, 84) * 0.5;
    const lamp = Math.hypot((x - width / 2) / 400, (y - height * 0.46) / 260);
    const tone = 4.2 - lamp * 2.4 + (grain - 0.5) * 2.1 + fine - 0.25 + ((x + y) % 2) * 0.22;
    if (knot < 2.4) return at(wood, 1);
    if (knot < 3.6) return at(wood, 2);
    return at(wood, Math.round(tone));
  });
  inkStone(s, width - 62, 26);
  brush(s, width - 6, 30);
  const petal = ramp(...P.blossom);
  for (const [x, y, turn] of DESK.petals) {
    s.shade(x + 1, y + 2, 6, 4, (i, j) => (Math.hypot(i - 2.5, j - 1.5) < 2.8 ? 0.35 : 0));
    s.box(x, y, 7, 6, (i, j) => {
      const [u, v] = turn ? [j, i * 0.8] : [i, j];
      const d = Math.hypot((u - 3) / 3.2, (v - 2.4) / 2.4);
      if (d > 1 || (u > 4 && Math.abs(v - 2.4) < 0.6)) return null;
      return at(petal, u + v < 4 ? 3 : u + v > 7 ? 1 : 2);
    });
  }
  return s.image;
}

function inkStone(s: Sheet, x: number, y: number): void {
  const stone = ramp(P.ink, ...P.stone);
  const [w, h] = [40, 58];
  s.shade(x + 3, y + 4, w, h, (i, j) => (worn(i, j, w, h, 5) ? 0.45 : 0));
  s.box(x, y, w, h, (i, j) => {
    if (!worn(i, j, w, h, 5)) return null;
    if (!worn(i - 1, j - 1, w - 2, h - 2, 4)) return at(stone, i + j < 46 ? 4 : 0);
    const well = Math.hypot((i - w / 2) / 13, (j - 17) / 10);
    const flat = worn(i - 5, j - 5, w - 10, h - 10, 4);
    if (!flat) return at(stone, hash(i >> 1, j >> 1, 85) > 0.85 ? 3 : 2);
    if (well < 1) return at(stone, well > 0.9 ? 1 : i + j < 32 && well > 0.55 ? 2 : 0);
    return at(stone, j < 7 || i < 7 ? 1 : noise(i, j, 7, 86) > 0.62 ? 1 : 2);
  });
}

function brush(s: Sheet, x: number, y: number): void {
  const cane = ramp(P.lines.wood, P.wood[2], P.wood[3], P.earth[3]);
  for (let j = 0; j < 84; j++) {
    const px = x - Math.round(j * 0.2);
    const tip = j > 64;
    const half = tip
      ? Math.max(0.4, 3.4 * Math.sin(Math.PI * Math.min(1, 0.32 + (j - 64) / 29)))
      : 2;
    blend(s.image, px + 4, y + j + 3, INK, 0.4);
    blend(s.image, px + 5, y + j + 3, INK, 0.3);
    for (let i = -Math.round(half); i <= half; i++) {
      const edge = i === -Math.round(half) ? 3 : i >= half - 0.5 ? 0 : 2;
      const hair = j > 74 ? INK : at(PAPER, edge === 3 ? 0 : edge === 0 ? 2 : 1);
      const ring = j === 60 || j === 20 || j === 62;
      s.set(px + i, y + j, tip ? hair : at(cane, ring ? 0 : j > 60 ? 1 : edge));
    }
  }
}
