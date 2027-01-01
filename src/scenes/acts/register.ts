import type Phaser from 'phaser';
import { REGISTER } from '../../../data/register';
import { playSfx } from '../../audio/playSfx';
import { hash } from '../../core/art/noise';
import { toneOf } from './mirage';
import type { Act } from './stage';

type Ink = Phaser.GameObjects.Graphics;

const { width: W, height: H, columns: COLUMNS } = REGISTER;
const PAGE = W / 2;
const PITCH = (PAGE - 18) / COLUMNS;
/** The middle of a column, from the right of the page whose left edge is at `left`. */
const columnAt = (left: number, i: number): number =>
  Math.round(left + PAGE - 10 - (i + 0.5) * PITCH);

/** A name written downwards, in a few strokes nobody has to read. */
function nameOf(g: Ink, x: number, y: number, length: number, seed: number): void {
  for (let i = 0; i < length; i++) {
    const top = y + i * 11;
    const wide = 5 + Math.floor(hash(seed, i, 71) * 4);
    g.fillRect(x - (wide >> 1), top, wide, 1);
    g.fillRect(x - 1 + Math.floor(hash(seed, i, 72) * 3), top - 1, 1, 8);
    if (hash(seed, i, 73) < 0.6) g.fillRect(x - (wide >> 1) + 1, top + 4, wide - 1, 1);
    if (hash(seed, i, 74) < 0.5) g.fillRect(x - 3, top + 7, 3, 1).fillRect(x + 2, top + 6, 2, 2);
  }
}

/** Marked absent: a small ring, left open. */
function absentAt(g: Ink, x: number, y: number): void {
  g.fillRect(x - 2, y, 4, 1)
    .fillRect(x - 3, y + 1, 1, 3)
    .fillRect(x + 2, y + 1, 1, 2);
  g.fillRect(x - 2, y + 4, 3, 1);
}

/** One page: `names` of its columns written, hers left out. */
function page(g: Ink, left: number, names: number, seed: number): void {
  g.fillStyle(toneOf(REGISTER.edge)).fillRect(left, -H / 2, PAGE, H);
  g.fillStyle(toneOf(REGISTER.paper)).fillRect(left + 2, -H / 2 + 2, PAGE - 4, H - 5);
  g.fillStyle(toneOf(REGISTER.worn));
  for (let i = 0; i < 16; i++)
    g.fillRect(
      left + 4 + Math.floor(hash(seed, i, 75) * (PAGE - 20)),
      -H / 2 + 5 + Math.floor(hash(seed, i, 76) * (H - 14)),
      3 + Math.floor(hash(seed, i, 77) * 9),
      1,
    );
  for (let i = 0; i <= COLUMNS; i++)
    g.fillRect(Math.round(left + PAGE - 10 - i * PITCH), -H / 2 + 12, 1, H - 24);
  for (let i = 0; i < names; i++) {
    const hand = REGISTER.hands[Math.floor(hash(seed, i, 78) * REGISTER.hands.length)];
    g.fillStyle(toneOf(hand ?? REGISTER.ink));
    nameOf(g, columnAt(left, i), -H / 2 + 20, 3 + Math.floor(hash(seed, i, 79) * 2), seed * 31 + i);
  }
}

/** The oldest book opens, on the names it was made for; the first of them has never been read out. */
export const registerRead: Act = async (stage) => {
  const { scene } = stage;
  const { hers, turns, strikeMs, opensMs, closesMs, says } = REGISTER;
  const { centerX, centerY, x, y, width, height } = scene.cameras.main.worldView;
  const dark = scene.add
    .rectangle(x, y, width, height, toneOf(REGISTER.ink), REGISTER.veil)
    .setOrigin(0)
    .setDepth(Number.MAX_SAFE_INTEGER)
    .setAlpha(0);
  scene.tweens.add({ targets: dark, alpha: 1, duration: opensMs });
  const cover = scene.add.graphics();
  cover.fillStyle(toneOf(REGISTER.cover)).fillRect(-W / 2 - 5, -H / 2 - 4, W + 10, H + 8);
  cover.fillStyle(toneOf(REGISTER.ink)).fillRect(-1, -H / 2 - 4, 2, H + 8);
  const pages = scene.add.graphics();
  const write = (left: number, right: number, seed: number): void => {
    pages.clear();
    page(pages, 0, right, seed);
    page(pages, -PAGE, left, seed + 1);
  };
  write(0, 0, 1);
  const own = scene.add.graphics().fillStyle(toneOf(REGISTER.ink));
  const book = scene.add
    .container(Math.round(centerX), Math.round(centerY) - 34, [cover, pages, own])
    .setDepth(Number.MAX_SAFE_INTEGER)
    .setScale(0, 1);
  playSfx(scene, 'page');
  const flat = (scaleX: number, ms: number): Promise<void> => {
    scene.tweens.add({ targets: book, scaleX, duration: ms, ease: 'Cubic.easeOut' });
    return stage.wait(ms);
  };
  await flat(1, opensMs);
  // Six pupils, then ten, then twenty: her column is still empty.
  for (const [left, right] of [
    [0, 7],
    [2, COLUMNS],
    [COLUMNS, COLUMNS],
  ] as const) {
    write(left, right, 1);
    // The first column waits for its name.
    pages.fillStyle(toneOf(REGISTER.paper));
    pages.fillRect(columnAt(0, 0) - 6, -H / 2 + 14, 12, H - 30);
    playSfx(scene, 'page');
    await stage.wait(opensMs);
  }
  await stage.say({ id: says.hands });
  const x0 = columnAt(0, 0);
  nameOf(own, x0, -H / 2 + 20, 4, 7);
  playSfx(scene, 'page');
  await stage.wait(opensMs);
  await stage.say({ id: says.first });
  for (let i = 0; i < hers.mornings; i++) {
    absentAt(own, x0, -H / 2 + 72 + i * 12);
    await stage.wait(hers.everyMs);
  }
  await stage.say({ id: says.absent });
  // Every morning, for a year.
  let ms: number = turns.ms;
  for (let i = 0; i < turns.count; i++) {
    write(COLUMNS, COLUMNS, 3 + i * 2);
    pages.fillStyle(toneOf(REGISTER.paper));
    pages.fillRect(x0 - 6, -H / 2 + 14, 12, H - 30);
    own.clear().fillStyle(toneOf(REGISTER.ink));
    nameOf(own, x0, -H / 2 + 20, 4, 7);
    for (let row = 0; row < 7; row++) absentAt(own, x0, -H / 2 + 72 + row * 12);
    playSfx(scene, 'page');
    await stage.wait(ms);
    ms *= turns.fasterBy;
  }
  await stage.say({ id: says.doorstep });
  const line = scene.add
    .rectangle(x0, -H / 2 + 16, 2, H - 34, toneOf(REGISTER.ink))
    .setOrigin(0.5, 0)
    .setScale(1, 0);
  book.add(line);
  scene.tweens.add({ targets: line, scaleY: 1, duration: strikeMs });
  await stage.wait(strikeMs);
  await stage.say({ id: says.struck });
  await stage.say({ id: says.name });
  // Ren shuts it.
  playSfx(scene, 'page');
  scene.tweens.add({ targets: dark, alpha: 0, duration: closesMs });
  await flat(0, closesMs);
  dark.destroy();
  book.destroy();
  await stage.say({ id: says.ren });
};
