import type Phaser from 'phaser';
import type { FragmentId } from '../../data/fragments';
import { ART_PALETTE as P } from '../../data/palette';
import type { UiRect } from '../core/ui/dialogueBand';
import { toneOf } from './acts/mirage';

type Draw = (g: Phaser.GameObjects.Graphics, at: UiRect, k: number) => void;
/** Fills a rectangle of the sheet, in art px. */
type Fill = (tone: string, x: number, y: number, width: number, height: number) => void;

const WIDTH = 56;
const HEIGHT = 36;

const sheet =
  (paper: string, edge: string, draw: (fill: Fill) => void): Draw =>
  (g, at, k) => {
    const fill: Fill = (tone, x, y, width, height) => {
      const [left, top] = [Math.round(x * k), Math.round(y * k)];
      g.fillStyle(toneOf(tone), 1).fillRect(
        at.x + left,
        at.y + top,
        Math.round((x + width) * k) - left,
        Math.round((y + height) * k) - top,
      );
    };
    fill(P.ink, 0, 0, WIDTH, HEIGHT);
    fill(edge, 1, 1, WIDTH - 2, HEIGHT - 2);
    fill(paper, 1, 1, WIDTH - 2, HEIGHT - 4);
    draw(fill);
  };

/** Someone round the fire, or by a stone. */
function person(fill: Fill, x: number, y: number, tone: string = P.ink): void {
  fill(tone, x, y, 3, 3);
  fill(tone, x - 1, y + 3, 5, 5);
}

/** A beast, on its four paws. */
function beast(fill: Fill, x: number, y: number, tone: string = P.ink): void {
  fill(tone, x, y, 6, 3);
  fill(tone, x, y + 3, 1, 2);
  fill(tone, x + 5, y + 3, 1, 2);
  fill(tone, x + 5, y - 2, 3, 3);
}

/** Writing: columns of it, from the right, as long as told. */
function columns(fill: Fill, x: number, lengths: readonly number[]): void {
  lengths.forEach((length, i) => {
    for (let y = 0; y < length; y += 4) fill(P.ink, x - i * 5, 5 + y, 2, y + 4 < length ? 3 : 2);
  });
}

/** What each fragment looks like, on a sheet of 56×36. */
export const FRAGMENT_ART: Readonly<Record<FragmentId, Draw>> = {
  // Old paper, torn on its left.
  parchment: sheet(P.washi[1], P.washi[2], (fill) => {
    [9, 12, 7, 10, 14, 8, 11, 6, 9].forEach((tear, i) => fill(P.ink, 0, i * 4, tear, 4));
    columns(fill, 48, [26, 22, 26, 18, 24, 12]);
  }),
  // Six round a fire, on stone; one is hammered out.
  stone: sheet(P.stone[3], P.stone[1], (fill) => {
    fill(P.stone[2], 4, 4, 12, 1);
    fill(P.stone[2], 38, 30, 13, 1);
    fill(P.gold[1], 26, 16, 4, 5);
    fill(P.gold[0], 27, 18, 2, 3);
    person(fill, 27, 4);
    person(fill, 12, 9);
    beast(fill, 10, 23);
    beast(fill, 25, 27);
    beast(fill, 40, 23);
    fill(P.stone[2], 39, 7, 9, 10);
    fill(P.stone[1], 41, 9, 3, 2);
    fill(P.stone[1], 45, 12, 2, 3);
    fill(P.stone[1], 40, 14, 3, 1);
  }),
  // Yuki's ink: five push, one stands aside.
  drawings: sheet(P.washi[0], P.washi[2], (fill) => {
    fill(P.ink, 4, 29, 48, 1);
    [8, 14, 18, 22, 24, 25, 25, 24].forEach((half, i) =>
      fill(P.ink, 40 - half / 2, 13 + i * 2, half / 2 + 8, 2),
    );
    person(fill, 27, 21);
    person(fill, 21, 21);
    beast(fill, 12, 24);
    person(fill, 5, 9);
    beast(fill, 14, 17);
    beast(fill, 24, 14);
  }),
  // The moon of the screen, and what was under it.
  eye: sheet(P.washi[0], P.gold[2], (fill) => {
    fill(P.gold[1], 1, 1, 54, 3);
    fill(P.gold[1], 1, 31, 54, 3);
    [10, 18, 24, 28, 30, 30, 28, 24, 18, 10].forEach((wide, i) =>
      fill(P.ink, 28 - wide / 2, 7 + i * 2, wide, 2),
    );
    [12, 20, 24, 24, 20, 12].forEach((wide, i) =>
      fill(P.washi[1], 28 - wide / 2, 11 + i * 2, wide, 2),
    );
    fill(P.gold[1], 24, 11, 8, 12);
    fill(P.ink, 27, 12, 2, 10);
  }),
  // The council's book, open: the same lines, then a last one.
  register: sheet(P.washi[0], P.washi[2], (fill) => {
    fill(P.vermilion[2], 1, 1, 2, 34);
    fill(P.vermilion[2], 53, 1, 2, 34);
    fill(P.washi[2], 27, 1, 2, 33);
    columns(fill, 48, [24, 24, 24, 24]);
    columns(fill, 22, [24, 24, 12]);
    fill(P.vermilion[1], 7, 5, 2, 20);
  }),
};
