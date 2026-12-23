import type Phaser from 'phaser';
import type { SpotLook } from '../../data/story';
import type { Direction } from '../core/movement/Walker';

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

const LANTERN = [' kk ', 'krrk', 'kyok', 'kyyk', 'kyok', 'krrk', ' kk '];

function paint(g: Phaser.GameObjects.Graphics, art: readonly string[], x: number, y: number): void {
  art.forEach((row, j) => {
    [...row].forEach((char, i) => {
      const color = COLORS[char];
      if (color === undefined) return;
      g.fillStyle(color, 1).fillRect(x + i * PIXEL, y + j * PIXEL, PIXEL, PIXEL);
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

/** Draws the hand lantern around the graphics' own origin. */
export function drawHandLantern(g: Phaser.GameObjects.Graphics): void {
  paint(g, LANTERN, -4, -7);
}

/** Where the hand that holds the lantern is, from the walker's centre, by facing. */
export const HAND: Readonly<Record<Direction, { readonly x: number; readonly y: number }>> = {
  down: { x: -12, y: 6 },
  up: { x: 12, y: 4 },
  left: { x: -14, y: 6 },
  right: { x: 14, y: 6 },
};
