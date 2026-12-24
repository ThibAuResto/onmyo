/**
 * The pictures behind the title and the fights (#243), drawn in code from what
 * stands on the maps: a sky, hills, trees, then night falls on them if it must.
 */
import { ARENA_ART, type ArenaId } from '../../../data/combat/arenas';
import { ART_PALETTE as P } from '../../../data/palette';
import { TITLE_ART } from '../../../data/ui/titleArt';
import { hash, noise } from './noise';
import { blend, createBitmap, parseHex, stamp, type Bitmap, type Rgb } from './pixels';
import { classrooms, dormitory, greatHall, type Drawn } from './scenery/buildings';
import { grass, water } from './scenery/ground';
import { bush, cedar, flowers, maple, pine, reeds, sakura } from './scenery/plants';
import { boat, BOAT_PANES, stoneLantern, STONE_LANTERN_PANES, torii } from './scenery/stones';

const c = parseHex;
type Paint = (x: number, y: number) => Rgb | null;

function fill(image: Bitmap, from: number, to: number, paint: Paint): void {
  for (let y = Math.max(0, from); y < Math.min(image.height, to); y++) {
    for (let x = 0; x < image.width; x++) {
      const color = paint(x, y);
      if (color !== null) image.data.set([...color, 255], (y * image.width + x) * 4);
    }
  }
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5] as const;
/** Bands that melt into each other, a dot at a time. */
function bands(colors: readonly string[], t: number, x: number, y: number): Rgb {
  const at = Math.max(0, Math.min(0.999, t)) * (colors.length - 1);
  const dot = ((BAYER[(y % 4) * 4 + (x % 4)] ?? 0) + 0.5) / 16;
  return c(colors[Math.floor(at) + (at % 1 > dot ? 1 : 0)] ?? P.ink);
}

const NIGHT_SKY = ['#121428', P.indigo[0], '#222750', P.indigo[1], '#34407c', '#4a5898'] as const;
const DAY_SKY = [P.water[1], '#74b7d2', '#8ec9de', P.water[2], '#d0ebee', P.washi[0]] as const;

/** Flat-bottomed clouds, in long drifts. */
function clouds(x: number, y: number, low: number, seed: number): number {
  const drift = noise(x, y * 3.2, 90, seed) * 0.62 + noise(x, y * 2.4, 26, seed + 1) * 0.38;
  return drift - 0.6 - Math.abs(y - low) / 420;
}

function stars(image: Bitmap, to: number): void {
  for (let i = 0; i < 150; i++) {
    const x = Math.floor(hash(i, 1, 70) * image.width);
    const y = Math.floor(hash(i, 2, 70) * to);
    const bright = hash(i, 3, 70);
    const dots: readonly (readonly [number, number])[] =
      bright > 0.93
        ? [
            [0, 0],
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ]
        : [[0, 0]];
    for (const [dx, dy] of dots)
      blend(
        image,
        x + dx,
        y + dy,
        c(bright > 0.5 ? P.white : P.indigo[3]),
        dx === 0 && dy === 0 ? 1 : 0.5,
      );
  }
}

/** The full moon: its seas, and a ring of mist round it. */
function moon(image: Bitmap, cx: number, cy: number, r: number): void {
  for (let y = cy - r * 3; y < cy + r * 3; y++) {
    for (let x = cx - r * 3; x < cx + r * 3; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r;
      if (d < 1) {
        const sea = noise(x, y, r * 0.5, 71) * 0.7 + noise(x, y, r * 0.2, 72) * 0.3;
        blend(
          image,
          x,
          y,
          c(d > 0.95 ? P.gold[1] : sea > 0.6 ? '#e9c768' : sea < 0.36 ? '#fbe9a8' : P.gold[0]),
          1,
        );
      } else {
        const halo = Math.floor(Math.max(0, 1 - (d - 1) / 1.6) ** 2 * 6) / 6;
        if (halo > 0) blend(image, x, y, c(P.gold[0]), halo * 0.24);
      }
    }
  }
}

/** A line of mountains: its colour, its crest, the mist at its foot. */
function mountains(
  image: Bitmap,
  base: number,
  rise: number,
  size: number,
  seed: number,
  colors: readonly [string, string, string],
): void {
  const crest = (x: number): number =>
    base -
    rise * (0.35 + noise(x, 0, size, seed) * 0.65) -
    noise(x, 0, size / 5, seed + 1) * rise * 0.22;
  fill(image, 0, base, (x, y) => {
    const deep = (y - crest(x)) / rise;
    if (deep < 0) return null;
    // Mist gathers at the foot, in long shreds; the crest catches the light.
    if (deep > 0.5 + (noise(x, y * 4, 60, seed + 2) - 0.5) * 0.5) return c(colors[2]);
    return y - crest(x) < 2 ? c(colors[1]) : c(colors[0]);
  });
}

/** Stands a drawing on a point: the middle of its foot. */
const stand = (image: Bitmap, art: Bitmap, x: number, foot: number): void =>
  stamp(image, art, Math.round(x - art.width / 2), foot - art.height);

/** A drawing at half its size, for what is far away. */
function far(art: Bitmap): Bitmap {
  const half = createBitmap(art.width >> 1, art.height >> 1);
  for (let y = 0; y < half.height; y++) {
    for (let x = 0; x < half.width; x++) {
      const sum = [0, 0, 0, 0];
      for (const [i, j] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ] as const) {
        const at = ((y * 2 + j) * art.width + x * 2 + i) * 4;
        if ((art.data[at + 3] ?? 0) === 0) continue;
        for (let k = 0; k < 3; k++) sum[k] = (sum[k] ?? 0) + (art.data[at + k] ?? 0);
        sum[3] = (sum[3] ?? 0) + 1;
      }
      const n = sum[3] ?? 0;
      if (n >= 2)
        half.data.set(
          [(sum[0] ?? 0) / n, (sum[1] ?? 0) / n, (sum[2] ?? 0) / n, 255],
          (y * half.width + x) * 4,
        );
    }
  }
  return half;
}

/** Night over what is drawn: the colours of the world's own night (data/lighting.ts), a little lighter. */
function nightfall(image: Bitmap, from: number, to: number): void {
  const tint = c('#515a9e');
  const { data, width } = image;
  for (let i = from * width * 4; i < Math.min(to, image.height) * width * 4; i += 4) {
    for (let k = 0; k < 3; k++) data[i + k] = ((data[i + k] ?? 0) * (tint[k] ?? 255)) / 255;
  }
}

/** Light round a flame, in rings: it warms what is there. */
function glow(image: Bitmap, cx: number, cy: number, r: number, strength: number): void {
  for (let y = Math.floor(cy - r); y < cy + r; y++) {
    for (let x = Math.floor(cx - r); x < cx + r; x++) {
      const d = Math.hypot(x - cx, (y - cy) * 1.25) / r;
      const step = Math.floor(Math.max(0, 1 - d) * 7) / 7;
      if (step > 0) blend(image, x, y, c('#ff9a3c'), step * strength);
    }
  }
}

function light(image: Bitmap, left: number, top: number, panes: Drawn['panes'], scale = 1): void {
  for (const [x, y, w, h] of panes) {
    const [x0, y0] = [Math.floor(left + x * scale), Math.floor(top + y * scale)];
    for (let j = 0; j < Math.max(1, Math.round(h * scale)); j++) {
      for (let i = 0; i < Math.max(1, Math.round(w * scale)); i++)
        blend(image, x0 + i, y0 + j, c('#ffd27a'), 1);
    }
  }
}

/** A row of cedars along the horizon, a gap in the middle if asked. */
function woodline(image: Bitmap, foot: number, seed: number, gap: number, half: boolean): void {
  const trees = [0, 1, 2, 3, 4].map((v) => (half ? far(cedar(v)) : cedar(v)));
  const step = half ? 15 : 27;
  for (let i = 0; i * step < image.width + step * 2; i++) {
    const x = i * step + Math.round((hash(i, seed, 73) - 0.5) * step * 0.6) - step / 2;
    if (Math.abs(x - image.width / 2) < gap) continue;
    const tree = trees[Math.floor(hash(i, seed, 74) * trees.length)];
    if (tree !== undefined) stand(image, tree, x, foot + Math.floor(hash(i, seed, 75) * 5));
  }
}

/** Raked gravel that runs away from the eye: its lines draw apart as they come near. */
function raked(x: number, d: number): Rgb {
  const wave = Math.sin(x / 70) * 0.5 + noise(x, d, 120, 28) * 1.6;
  const at = Math.log(1 + d / 16) * 11 + wave;
  const thick = 1 / (1 + d / 16) / 1.4;
  const line = at - Math.floor(at);
  if (line < Math.max(0.12, thick)) return c(P.stone[3]);
  if (line < Math.max(0.2, thick * 2)) return c(P.white);
  return hash(x >> 1, d, 29) > 0.95 ? c(P.stone[3]) : c(P.hairSilver[2]);
}

export function arenaArt(kind: ArenaId): Bitmap {
  const { width, height, horizon } = ARENA_ART;
  const image = createBitmap(width, height);
  const dark = kind !== 'day';
  fill(image, 0, horizon, (x, y) => {
    const sky = dark ? NIGHT_SKY : DAY_SKY;
    const cloud = clouds(x, y, horizon - 120, dark ? 80 : 84);
    if (cloud > 0 && dark) return c(cloud > 0.07 ? '#3d4a8a' : '#2f3a70');
    if (cloud > 0) return c(cloud > 0.05 ? P.white : '#dcf0f0');
    return bands(sky, 1 - (horizon - y) / 270, x, y);
  });
  if (dark) {
    stars(image, horizon - 60);
    moon(image, width / 2, horizon - 96, 34);
  }
  mountains(
    image,
    horizon,
    84,
    120,
    90,
    dark ? ['#2a3160', '#34407c', '#252b56'] : ['#7fb0b8', '#96c4c4', '#8fbfb0'],
  );
  mountains(
    image,
    horizon,
    48,
    90,
    94,
    dark ? ['#1f2a4c', '#26345a', '#1b2444'] : ['#5f9a7a', '#74ad84', '#5a9470'],
  );
  woodline(image, horizon + 2, 1, 0, true);
  const shrine = kind === 'shrine';
  fill(image, horizon, height, (x, y) => {
    // The ground runs away from the eye: its grain widens as it comes near.
    const near = 0.35 + ((y - horizon) / 200) * 0.9;
    const u = Math.floor((x - width / 2) / near + 1000);
    const v = Math.floor((y - horizon) / near ** 1.1 + 40);
    return shrine ? raked(x, y - horizon) : grass(u, v);
  });
  if (shrine) {
    woodline(image, horizon + 8, 3, 104, false);
    stand(image, torii(), width / 2, horizon + 12);
    for (const x of [236, 404]) stand(image, stoneLantern(), x, horizon + 16);
    for (const x of [6, 634]) stand(image, sakura(false), x, horizon + 22);
  } else {
    for (const [x, art, foot] of [
      [10, sakura(false), 16],
      [236, pine(), 12],
      [634, sakura(false), 18],
      [398, maple(), 12],
      [68, bush('azalea'), 14],
      [442, bush('plain'), 12],
      [320, bush('plain'), 8],
      [352, bush('azalea'), 10],
    ] as const)
      stand(image, art, x, horizon + foot);
    for (let i = 0; i < 26; i++) {
      const art =
        i % 4 === 0
          ? reeds(i)
          : flowers((['daisy', 'bellflower', 'fern'] as const)[i % 3] ?? 'fern');
      stand(image, art, hash(i, 1, 76) * width, horizon + 44 + Math.floor(hash(i, 2, 76) * 190));
    }
  }
  if (dark) {
    nightfall(image, horizon, height);
    // The sky keeps its own night; what stands against it takes the ground's.
    shadeTrees(image, horizon);
    if (shrine) {
      for (const x of [236, 404]) {
        glow(image, x, horizon - 8, 62, 0.55);
        light(image, x - 16, horizon + 16 - 52, STONE_LANTERN_PANES);
      }
    } else {
      for (let i = 0; i < 24; i++) {
        const [x, y] = [
          Math.floor(hash(i, 5, 77) * width),
          horizon - 14 + Math.floor(hash(i, 6, 77) * 150),
        ];
        glow(image, x, y, 5, 0.5);
        blend(image, x, y, c('#f6f0a0'), 1);
      }
    }
  }
  return image;
}

/** Night on what stands over the horizon: whatever is not sky, moon or mountain, told by its green, pink or red. */
function shadeTrees(image: Bitmap, horizon: number): void {
  const { data, width } = image;
  const tint = c('#5a62a0');
  for (let y = horizon - 130; y < horizon; y++) {
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4;
      const [r, g, b] = [data[at] ?? 0, data[at + 1] ?? 0, data[at + 2] ?? 0];
      const moonlit = Math.hypot(x - width / 2, y - horizon + 96) < 36 && r > 200 && g > 160;
      if (moonlit || b > Math.max(r, g) + 14) continue;
      for (let k = 0; k < 3; k++) data[at + k] = ((data[at + k] ?? 0) * (tint[k] ?? 255)) / 255;
    }
  }
}

/** The title: the boat comes in at night, the academy lit on its island, a gate standing in the sea. */
export function titleArt(): Bitmap {
  const { width, height, sea, moon: m, gate, ship, shore } = TITLE_ART;
  const image = createBitmap(width, height);
  fill(image, 0, sea, (x, y) => {
    const cloud = clouds(x, y, sea - 80, 80);
    if (cloud > 0) return c(cloud > 0.07 ? '#3d4a8a' : '#2c356a');
    return bands(NIGHT_SKY, y / sea, x, y);
  });
  stars(image, sea - 40);
  moon(image, m.x, m.y, m.r);
  mountains(image, sea, 58, 130, 97, ['#2a3160', '#34407c', '#252b56']);

  // The island on its own layer: night falls on it alone.
  const land = createBitmap(width, height);
  const top = (x: number): number => {
    const t = (x - shore.x) / shore.half;
    return Math.abs(t) >= 1 ? sea + 1 : sea - shore.rise * (1 - t ** 4) - noise(x, 0, 26, 98) * 7;
  };
  fill(land, 0, sea + 2, (x, y) => {
    const t = top(x);
    if (y < t) return null;
    return y - t < 7 + noise(x, 0, 9, 99) * 6
      ? c(P.meadow[1])
      : c(noise(x, y, 8, 100) > 0.5 ? P.stone[2] : P.stone[1]);
  });
  const houses = [
    { art: greatHall(), x: shore.x + 4, foot: sea - shore.rise + 10 },
    { art: dormitory(), x: shore.x - 116, foot: sea - shore.rise + 14 },
    { art: classrooms(), x: shore.x + 122, foot: sea - shore.rise + 14 },
  ];
  const trees = [0, 1, 2, 3, 4].map((v) => far(cedar(v)));
  const plant = (i: number, x: number, foot: number): void => {
    const pink = hash(i, 8, 101) > 0.86;
    stand(land, pink ? far(sakura(false)) : (trees[i % trees.length] ?? far(maple())), x, foot);
  };
  for (let i = 0; i < 60; i++) {
    const x = shore.x + (hash(i, 7, 101) * 2 - 1) * shore.half * 0.93;
    plant(i, x, Math.round(top(x)) + 6);
  }
  for (const { art, x, foot } of houses) stand(land, far(art.image), x, foot);
  for (let i = 60; i < 84; i++) {
    const x = shore.x + (hash(i, 7, 101) * 2 - 1) * shore.half * 0.95;
    const foot = Math.round(top(x)) + 16;
    if (houses.some((h) => Math.abs(h.x - x) < 26)) continue;
    plant(i, x, foot);
  }
  nightfall(land, 0, height);
  stamp(image, land, 0, 0);
  for (const { art, x, foot } of houses) {
    glow(image, x, foot - 22, 54, 0.32);
    light(
      image,
      Math.round(x - art.image.width / 4),
      foot - (art.image.height >> 1),
      art.panes,
      0.5,
    );
  }

  const shoreline = createBitmap(width, sea);
  shoreline.data.set(image.data.subarray(0, width * sea * 4));
  fill(image, sea, height, (x, y) => {
    // The sea gives the sky and the shore back, broken by its swell.
    const d = y - sea;
    const sway = Math.round((noise(x * 0.4, y * 5, 9, 102) - 0.5) * (4 + d * 0.16));
    const from =
      (Math.max(0, sea - 1 - Math.round(d * 1.15)) * width +
        Math.max(0, Math.min(width - 1, x + sway))) *
      4;
    const seen: Rgb = [
      shoreline.data[from] ?? 0,
      shoreline.data[from + 1] ?? 0,
      shoreline.data[from + 2] ?? 0,
    ];
    const own = water(x, Math.round(y * 1.4), true);
    const k = 0.5 - Math.min(0.3, d / 420);
    const deep: Rgb = [own[0] * 0.42, own[1] * 0.46, own[2] * 0.72];
    return [
      Math.round(deep[0] * (1 - k) + seen[0] * k),
      Math.round(deep[1] * (1 - k) + seen[1] * k),
      Math.round(deep[2] * (1 - k) + seen[2] * k),
    ];
  });
  // The moon's road on the water.
  for (let y = sea + 2; y < height; y += 3) {
    const spread = 9 + (y - sea) * 0.24;
    for (let i = 0; i < 4; i++) {
      const x = m.x + (hash(i, y, 103) * 2 - 1) * spread;
      const long = 4 + hash(i, y, 104) * 14;
      for (let dx = 0; dx < long; dx++)
        blend(image, Math.floor(x + dx - long / 2), y, c(P.gold[0]), 0.62);
    }
  }
  for (const { art, x, foot, panes } of [
    { art: torii(), x: gate.x, foot: gate.y, panes: [] },
    { art: boat(), x: ship.x, foot: ship.y, panes: BOAT_PANES },
  ]) {
    const layer = createBitmap(art.width, art.height);
    stamp(layer, art, 0, 0);
    nightfall(layer, 0, layer.height);
    const left = Math.round(x - art.width / 2);
    reflect(image, layer, left, foot);
    stamp(image, layer, left, foot - art.height);
    light(image, left, foot - art.height, panes);
    for (const [px, py] of panes) glow(image, left + px + 3, foot - art.height + py + 3, 46, 0.5);
    for (let dx = -4; dx < art.width + 4; dx++)
      if (hash(dx >> 2, x, 105) > 0.4)
        blend(image, left + dx, foot + (dx % 9 === 0 ? 1 : 0), c(P.indigo[3]), 0.5);
  }
  return image;
}

/** A drawing upside down in the water under it, fading, cut by the waves. */
function reflect(image: Bitmap, art: Bitmap, left: number, foot: number): void {
  for (let d = 0; d < Math.min(70, art.height); d++) {
    if (hash(d >> 1, 1, 106) > 0.72) continue;
    const sway = Math.round(Math.sin(d * 0.9) * (1 + d * 0.05));
    for (let x = 0; x < art.width; x++) {
      const at = ((art.height - 1 - Math.floor(d * 1.3)) * art.width + x) * 4;
      if ((art.data[at + 3] ?? 0) === 0) continue;
      blend(
        image,
        left + x + sway,
        foot + d,
        [art.data[at] ?? 0, art.data[at + 1] ?? 0, art.data[at + 2] ?? 0],
        0.5 * (1 - d / 74),
      );
    }
  }
}
