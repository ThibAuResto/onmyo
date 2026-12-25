import type Phaser from 'phaser';
import type { SpotLook } from '../../data/story';

/** Small things of the story drawn in code, one character per 2×2 pixels (the pack's pixel size). */
const PIXEL = 2;

const COLORS: Readonly<Record<string, number>> = {
  k: 0x121018,
  c: 0xf4ead5,
  s: 0xc9b48a,
  r: 0xc23b22,
  d: 0x3b2418,
  g: 0x75757f,
  G: 0xa8a8b0,
  D: 0x4a4a52,
  m: 0x4f8a4b,
  y: 0xf6d77a,
  o: 0xe0b04a,
  '*': 0x3b2418,
};

const LOOKS: Readonly<Record<SpotLook, readonly string[]>> = {
  paper: [
    '    kkkkkk  ',
    '   kccccck  ',
    '   kcrrrck  ',
    '  kcccrcck  ',
    '  kcrrrck   ',
    '  kccrcck   ',
    ' kcrrrck    ',
    ' kscccsk    ',
    ' ks ksk     ',
    '  k  k      ',
  ],
  tracks: [
    ' d d      ',
    'd d d     ',
    ' ddd  d d ',
    ' ddd d d d',
    '      ddd ',
    ' d d  ddd ',
    'd d d     ',
    ' ddd      ',
    ' ddd      ',
  ],
  stones: [
    '     kkkk     ',
    '    kGGggk    ',
    '    kGgggk    ',
    ' kk kggDDk kk ',
    'kGgkkgDDkkkGgk',
    'kGggkkkkkkGggk',
    'kggDk    kggDk',
    'kmDDk    kgDmk',
    ' kkk      kkk ',
  ],
};

/** Akari's stroke, one character per pixel: a brush turned once in the air, open at the end. */
const STROKE = [
  '    oyyyo   ',
  '  oywwwwyo  ',
  ' oywyo oywo ',
  ' ywo    oyy ',
  'oyy      yo ',
  'oyy      o  ',
  ' ywo    o   ',
  ' oywyooyyo  ',
  '  oywwwyo   ',
  '    ooo     ',
];

/** The stroke of light, centred on its own origin. */
export function drawStroke(g: Phaser.GameObjects.Graphics): void {
  STROKE.forEach((row, y) =>
    [...row].forEach((char, x) => {
      const color = char === 'w' ? 0xfffbe8 : COLORS[char];
      if (color === undefined) return;
      g.fillStyle(color, 1).fillRect(x - row.length / 2, y - STROKE.length / 2, 1, 1);
    }),
  );
}

/**
 * The hand lantern, one character per pixel: a paper chōchin hung from a short
 * stick. `*` is where the hand holds it; mirrored when it is held to the left.
 */
const LANTERN = [
  '          kk  ',
  '         kddk ',
  '        kdkkdk',
  '       kdk ks ',
  '      kdk kddk',
  '     kdk krrrrk',
  '    kdk kryyorrk',
  '   kdk  kroccyrk',
  '  kdk   krycccrk',
  ' kdk    kroccyrk',
  'k*k     kryccork',
  'kdk     kroyyrrk',
  ' k       krrrrk',
  '          kddk',
  '           rr ',
  '           rr ',
];
const GRIP = { x: 1, y: 10 } as const;

function paint(
  g: Phaser.GameObjects.Graphics,
  art: readonly string[],
  x: number,
  y: number,
  pixel = PIXEL,
): void {
  art.forEach((row, j) => {
    [...row].forEach((char, i) => {
      const color = COLORS[char];
      if (color === undefined) return;
      g.fillStyle(color, 1).fillRect(x + i * pixel, y + j * pixel, pixel, pixel);
    });
  });
}

/** Draws a spot centred on a point of the world. */
export function drawSpot(
  g: Phaser.GameObjects.Graphics,
  look: SpotLook,
  x: number,
  y: number,
): void {
  const art = LOOKS[look];
  const width = Math.max(...art.map((row) => row.length)) * PIXEL;
  paint(g, art, x - Math.round(width / 2), y - Math.round((art.length * PIXEL) / 2));
}

/** Draws the hand lantern around the graphics' own origin: the hand. */
export function drawHandLantern(g: Phaser.GameObjects.Graphics): void {
  paint(g, LANTERN, -GRIP.x, -GRIP.y, 1);
}
