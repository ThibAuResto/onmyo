import type Phaser from 'phaser';
import { PAPERS } from '../../../data/papers';
import { playSfx } from '../../audio/playSfx';
import { parseHex } from '../../core/art/pixels';
import type { Act } from './stage';

type Ink = Phaser.GameObjects.Graphics;

const tone = (hex: string): number => {
  const [r, g, b] = parseHex(hex);
  return (r << 16) | (g << 8) | b;
};
const INK = tone(PAPERS.ink);

/** Someone, in three strokes: a head, a robe, a hat for the oldest. */
function someone(g: Ink, x: number, y: number, hat = false): void {
  g.fillRect(x - 2, y - 16, 5, 5);
  if (hat) g.fillRect(x - 5, y - 17, 11, 2);
  for (let row = 0; row < 10; row++) {
    const half = 2 + Math.floor(row / 3);
    g.fillRect(x - half, y - 10 + row, half * 2 + 1, 1);
  }
}

/** A hill, by its outline alone. */
function hill(g: Ink, y: number, height: number, half: number): void {
  let last = 0;
  for (let x = -half; x <= half; x++) {
    const rise = Math.round(height * Math.exp(-((x / (half * 0.55)) ** 2)));
    g.fillRect(x, y - Math.max(rise, last), 1, Math.abs(rise - last) + 2);
    last = rise;
  }
}

/** A stone, washed in ink, with a shoulder on one side. */
function stone(g: Ink, x: number, y: number, half: number, height: number): void {
  for (let row = 0; row < height; row++) {
    const wide = Math.round(half * Math.sqrt(1 - (1 - (row + 1) / height) ** 2.4));
    // A dry brush: it leaves the paper bare here and there.
    if (row % 5 === 3) g.fillRect(x - wide, y - height + row, wide, 1);
    else g.fillRect(x - wide, y - height + row, wide * 2 - (row < height / 5 ? 3 : 0), 1);
  }
}

function door(g: Ink, y: number): void {
  g.fillRect(-19, y - 46, 38, 4).fillRect(-16, y - 39, 32, 2);
  g.fillRect(-15, y - 42, 3, 42)
    .fillRect(12, y - 42, 3, 42)
    .fillRect(-1, y - 37, 2, 37);
}

/** A roof with its corners turned up, and the two walls under it. */
function roof(g: Ink, x: number, y: number, half: number, wall: number): void {
  for (let row = 0; row < 12; row++) {
    const wide = Math.round(half * (0.45 + 0.55 * (row / 11) ** 1.6));
    g.fillRect(x - wide, y + row, wide * 2, 1);
  }
  g.fillRect(x - half - 3, y + 8, 4, 3).fillRect(x + half - 1, y + 8, 4, 3);
  g.fillRect(x - half + 8, y + 12, 2, wall).fillRect(x + half - 10, y + 12, 2, wall);
}

/** What the player saw, sheet by sheet: the six in the woods, the bare hill, the door on the strand. */
const DRAWINGS: readonly ((g: Ink) => void)[] = [
  (g) => {
    stone(g, 48, 22, 26, 50);
    [-66, -50, -34, -18, -2].forEach((x, i) => someone(g, x, 22 + (i % 2) * 3));
    g.fillRect(-60, 12, 84, 1);
    someone(g, 12, 19, true);
    g.fillRect(-74, 28, 148, 1);
  },
  (g) => {
    hill(g, 36, 44, 74);
    [-16, -4, 8, 20].forEach((x) => someone(g, x, -8));
    // The moon looks on: a ring, one turn of the brush.
    g.fillRect(48, -46, 10, 2).fillRect(48, -32, 10, 2);
    g.fillRect(44, -42, 2, 8).fillRect(60, -42, 2, 8);
    g.fillRect(46, -44, 2, 2)
      .fillRect(58, -44, 2, 2)
      .fillRect(46, -34, 2, 2)
      .fillRect(58, -34, 2, 2);
  },
  (g) => {
    hill(g, 44, 14, 74);
    door(g, 30);
    stone(g, 22, 32, 14, 28);
    someone(g, -52, 38, true);
  },
];

/** Yuki lays the drawings out, reads the copy of the screen, and draws the school over the door. */
export const firstStone: Act = async (stage) => {
  const { scene } = stage;
  const { at, width, height, slide, strokeMs, veil, says } = PAPERS;
  const { centerX, centerY, x, y, width: w, height: h } = scene.cameras.main.worldView;
  const dark = scene.add
    .rectangle(x, y, w, h, INK, veil)
    .setOrigin(0)
    .setDepth(Number.MAX_SAFE_INTEGER)
    .setAlpha(0);
  scene.tweens.add({ targets: dark, alpha: 1, duration: slide.ms });
  const on = scene.add
    .container(Math.round(centerX), Math.round(centerY))
    .setDepth(Number.MAX_SAFE_INTEGER);
  const sheets = at.map((place, i) => {
    const g = scene.add.graphics();
    g.fillStyle(tone(PAPERS.edge)).fillRect(-width / 2, -height / 2 + 2, width, height);
    g.fillStyle(tone(PAPERS.paper)).fillRect(-width / 2, -height / 2, width, height);
    g.fillStyle(INK);
    DRAWINGS[i]?.(g);
    return scene.add.container(place.x, place.y + slide.px, [g]).setAlpha(0);
  });
  on.add(sheets);
  for (const [i, sheet] of sheets.entries()) {
    playSfx(scene, 'page');
    scene.tweens.add({ targets: sheet, alpha: 1, duration: slide.ms });
    scene.tweens.add({
      targets: sheet,
      y: at[i]?.y ?? 0,
      duration: slide.ms,
      ease: 'Cubic.easeOut',
      onUpdate: () => sheet.setY(Math.round(sheet.y)),
    });
    await stage.wait(slide.nextMs);
  }
  await stage.say({ id: says.laid });
  await stage.say({ id: says.copy });
  await stage.say({ id: says.stone });
  for (const [rx, ry, half, wall] of [
    [0, -52, 36, 6],
    [0, -34, 50, 52],
    [-56, -14, 22, 34],
    [56, -14, 22, 34],
  ] as const) {
    const g = scene.add.graphics().setAlpha(0).fillStyle(INK);
    roof(g, rx, ry, half, wall);
    sheets[2]?.add(g);
    scene.tweens.add({ targets: g, alpha: 1, duration: strokeMs });
    await stage.wait(strokeMs);
  }
  await stage.say({ id: says.school });
  scene.tweens.add({ targets: [dark, on], alpha: 0, duration: slide.ms });
  await stage.wait(slide.ms);
  dark.destroy();
  on.destroy();
};
