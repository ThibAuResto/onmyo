import { CROWD_FOLK, CROWD_KINDS, CROWD_SHEET } from '../../../data/crowds';
import { POSE } from '../../../data/gait';
import { ART_PALETTE as P } from '../../../data/palette';
import { FOLK } from '../../../data/people';
import { CREATURES, creatureSheet, FACINGS } from './creatures';
import { hash } from './noise';
import { personSheet } from './people';
import { blit, createBitmap, parseHex, type Bitmap, type Rgb } from './pixels';

const PETALS = P.withered.slice(1).map(parseHex);
const MOSS = [P.green[1], P.green[2], P.meadow[1]].map(parseHex);
const PAPER = parseHex(P.washi[0]);
const FOLD = parseHex(P.washi[2]);
const SEAL = parseHex(P.vermilion[1]);
const BRUSH = parseHex(P.ink);

const solid = (image: Bitmap, x: number, y: number): boolean =>
  x >= 0 &&
  y >= 0 &&
  x < image.width &&
  y < image.height &&
  (image.data[(y * image.width + x) * 4 + 3] ?? 0) > 0;

function dot(image: Bitmap, x: number, y: number, color: Rgb): void {
  if (x < 0 || y < 0 || x >= image.width || y >= image.height) return;
  image.data.set([...color, 255], (y * image.width + x) * 4);
}

/** What fell on its back and that it never shook off: along everything that faces the sky. */
function covered(image: Bitmap, moss: boolean, seed: number): void {
  const tops: (readonly [number, number])[] = [];
  for (let x = 0; x < image.width; x++) {
    const y = Array.from({ length: image.height }, (_, i) => i).find((i) => solid(image, x, i));
    if (y !== undefined) tops.push([x, y]);
  }
  for (const [x, y] of tops) {
    const deep = 1 + Math.floor(hash(x >> 1, seed, 201) * (moss ? 5 : 3));
    for (let d = 0; d < deep; d++) {
      if (!solid(image, x, y + d) || hash(x, y + d, 202 + seed) > (moss ? 0.86 : 0.62)) continue;
      const ramp = moss && hash(x >> 1, (y + d) >> 1, 203) < 0.7 ? MOSS : PETALS;
      dot(image, x, y + d, ramp[Math.floor(hash(x >> 1, y + d, 204) * ramp.length)] ?? PAPER);
    }
  }
}

/** The ofuda that binds it: a strip of paper on its brow, or on its side. */
function bound(image: Bitmap, large: boolean, lean: number): void {
  const at: (readonly [number, number])[] = [];
  for (let y = 0; y < image.height; y++)
    for (let x = 0; x < image.width; x++) if (solid(image, x, y)) at.push([x, y]);
  const xs = at.map(([x]) => x);
  const ys = at.map(([, y]) => y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, foot] = [Math.min(...ys), Math.max(...ys)];
  const [w, h] = large ? [7, 13] : [5, 9];
  const x0 = Math.round((left + right) / 2 + (lean * (right - left)) / 5 - w / 2);
  const y0 = Math.round(top + (foot - top) * 0.36);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const edge = x === w - 1 || y === h - 1;
      const seal = y === 1 && x > 0 && x < w - 1;
      const brush = x === w >> 1 && y > 2 && y < h - 1 && y % 3 !== 2;
      dot(image, x0 + x, y0 + y, seal ? SEAL : brush ? BRUSH : edge ? FOLD : PAPER);
    }
}

/** One of them alone, that has stood there longest, and is brushed each morning: nothing on its back. */
export function oldest(kind: 'iwabe'): Bitmap {
  const { size } = CREATURES[kind];
  const one = createBitmap(size, size);
  const x = FACINGS.indexOf('down') * size;
  blit(one, creatureSheet(kind, 1), 0, 0, { x, y: 0, width: size, height: size });
  bound(one, false, 0);
  return one;
}

/** Every creature of a crowd, in one image: all of them are then drawn at once (ADR 0016). */
export function crowdSheet(): Bitmap {
  const { size, ways, walk, bound: marks } = CROWD_SHEET;
  const poses = walk + marks.length;
  const sheet = createBitmap(ways.length * poses * size, (CROWD_KINDS.length + CROWD_FOLK) * size);
  // Four of the eight rows someone walks in.
  const lines = Array.from({ length: walk }, (_, pose) =>
    pose === 0 ? POSE.stand : POSE.walk + pose * 2 - 1,
  );
  const rows = [
    ...CROWD_KINDS.map((kind) => ({
      from: creatureSheet(kind, walk),
      own: CREATURES[kind].size as number,
      folk: false,
    })),
    ...FOLK.map((look) => ({ from: personSheet(look, lines), own: size as number, folk: true })),
  ];
  for (const [row, { from, own, folk }] of rows.entries()) {
    // Smaller ones stand on the same ground: the middle of their tile.
    const [dx, dy] = own === size ? [0, 0] : [(size - own) / 2, size - own];
    for (const [i, way] of ways.entries()) {
      const column = FACINGS.indexOf(way);
      const cell = (pose: number): Bitmap => {
        const one = createBitmap(size, size);
        const line = (folk ? lines[pose] : pose) ?? pose;
        blit(one, from, dx, dy, { x: column * own, y: line * own, width: own, height: own });
        return one;
      };
      for (let pose = 0; pose < poses; pose++) {
        const one = cell(pose < walk ? pose : 0);
        if (pose >= walk) {
          covered(one, !folk && marks[pose - walk] === 'moss', row * 4 + i);
          if (!folk) bound(one, own === size, way === 'left' ? -1 : way === 'right' ? 1 : 0);
        }
        blit(sheet, one, (i * poses + pose) * size, row * size);
      }
    }
  }
  return sheet;
}
