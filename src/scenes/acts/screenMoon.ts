/** What Arawa finds under the moon of the founder's screen (docs/year-4.md, step 9). */
import type Phaser from 'phaser';
import { SCREEN_MOON } from '../../../data/screenMoon';
import { playSfx } from '../../audio/playSfx';
import { hash, noise } from '../../core/art/noise';
import { toneOf } from './mirage';
import type { Act } from './stage';

/** Drawn by cells of two px, like the rest of the picture. */
const CELL = 2;

const disc = (row: number, radius: number): number =>
  Math.sqrt(Math.max(0, radius ** 2 - row ** 2));

/** A man in white, alone, who looks at nobody. */
function drawMan(on: Phaser.GameObjects.Graphics): void {
  const { x, y, robe, skin, hair, stone } = SCREEN_MOON.man;
  const row = (tone: string, half: number, up: number, off = 0): void => {
    on.fillStyle(toneOf(tone)).fillRect(x - half + off, y - up, half * 2, CELL);
  };
  const [fold, plain, lit] = robe;
  for (let up = CELL; up <= 58; up += CELL) {
    const half = Math.round((up < 40 ? 20 - up * 0.17 : 13 - (up - 40) * 0.25) / CELL) * CELL;
    row(hair, half + CELL, up);
    row(plain, half, up);
    row(fold, 3, up, half - 5);
    if (up < 34) row(fold, 1, up, -4);
    row(lit, 2, up, 3 - half);
  }
  for (let up = 56; up <= 76; up += CELL) {
    const half = Math.round(disc(up - 66, 10) / CELL) * CELL;
    row(hair, half + CELL, up);
    if (up < 70) row(skin, Math.max(CELL, half - CELL), up);
  }
  // The topknot, then the stone against him.
  for (const up of [78, 80, 82]) row(hair, 4, up);
  for (let up = 26; up <= 46; up += CELL) {
    const half = Math.round(Math.min(18, 13 + disc(up - 36, 10) * 0.6) / CELL) * CELL;
    row(hair, half + CELL, up);
    row(up < 32 ? stone[0] : up < 42 ? stone[1] : stone[2], half, up);
  }
}

/** The three leaves: gold sky, bare hill, red frame. */
function drawScreen(on: Phaser.GameObjects.Graphics): void {
  const { width, height, leaves, frame, sky, hill } = SCREEN_MOON;
  const [left, top] = [-width / 2, -height / 2];
  for (let y = top; y < top + height; y += CELL)
    for (let x = left; x < left + width; x += CELL) {
      const crest = hill.top - Math.cos((x / width) * Math.PI) * hill.rise;
      const [square, line] = [Math.floor(x / sky.square), Math.floor(y / sky.square)];
      const worn = noise(x, y * 2, 34, 396) + hash(square, line, 396) * 0.22;
      const tone =
        y > crest
          ? hill.tones[y < crest + 3 ? 0 : noise(x, y, 18, 397) > 0.45 ? 1 : 2]
          : sky.tones[worn > 0.82 ? 2 : worn > 0.42 ? 1 : 0];
      on.fillStyle(toneOf(tone)).fillRect(x, y, CELL, CELL);
    }
  drawMan(on);
  const [dark, body, light] = frame;
  const bar = (x: number, y: number, w: number, h: number): void => {
    on.fillStyle(toneOf(dark)).fillRect(x, y, w, h);
    on.fillStyle(toneOf(body)).fillRect(x + 2, y + 2, w - 4, h - 4);
    on.fillStyle(toneOf(light)).fillRect(x + 2, y + 2, w > h ? w - 4 : 2, w > h ? 2 : h - 4);
  };
  for (let i = 0; i <= leaves; i++) {
    const x = Math.round(left + (width / leaves) * i);
    // The hinges are thinner than the edges, and the moon lies on the middle leaf.
    bar(
      x - (i === 0 || i === leaves ? 5 : 3),
      top - 5,
      i === 0 || i === leaves ? 10 : 6,
      height + 10,
    );
  }
  bar(left - 5, top - 5, width + 10, 10);
  bar(left - 5, top + height - 5, width + 10, 10);
}

/** The older ink: an eye, wide open, that looks at whoever looks. */
function drawEye(on: Phaser.GameObjects.Graphics): void {
  const { half, high, white, shade, iris, irisRadius, pupil, light, ink, night } = SCREEN_MOON.eye;
  const { radius } = SCREEN_MOON.moon;
  const span = (x: number, y: number, width: number, tone: string): void => {
    on.fillStyle(toneOf(tone)).fillRect(x, y, width, CELL);
  };
  for (let y = -radius; y < radius; y += CELL) {
    const round = Math.round(disc(y, radius) / CELL) * CELL;
    span(-round, y, round * 2, night);
  }
  // The lids: two arcs that meet at the corners.
  for (let x = -half; x < half; x += CELL) {
    const lid = high * (1 - (x / half) ** 2);
    const [up, down] = [Math.round((-lid * 1.1) / CELL) * CELL, Math.round(lid / CELL) * CELL];
    on.fillStyle(toneOf(white)).fillRect(x, up, CELL, down - up);
    on.fillStyle(toneOf(shade)).fillRect(x, up, CELL, Math.min(8, down - up));
    for (let y = up; y < down; y += CELL) {
      const far = Math.hypot(x, y);
      if (far >= irisRadius) continue;
      // Rays, painted one by one, round a tall pupil.
      const ray = Math.sin(Math.atan2(y, x) * 14) > 0.1 ? 1 : 0;
      const slit = (x / (pupil * 0.62)) ** 2 + (y / (pupil * 1.9)) ** 2 < 1;
      const tone =
        slit || far > irisRadius - 3 ? ink : iris[far > irisRadius * 0.72 ? ray : ray + 1];
      on.fillStyle(toneOf(tone ?? ink)).fillRect(x, y, CELL, CELL);
    }
    // One stroke of the brush each, thick in the middle.
    const stroke = Math.max(CELL, Math.round((5 * (1 - (x / half) ** 2)) / CELL) * CELL);
    on.fillStyle(toneOf(ink)).fillRect(x, up - stroke, CELL, stroke + CELL);
    on.fillRect(x, down, CELL, Math.max(CELL, stroke - CELL));
  }
  for (const [at, length] of [
    [-34, 8],
    [-14, 12],
    [8, 12],
    [30, 8],
  ] as const)
    for (let i = 0; i < length; i += CELL) {
      const lid = high * 1.1 * (1 - (at / half) ** 2);
      on.fillStyle(toneOf(ink)).fillRect(
        Math.round((at + (at / half) * i * 0.8) / CELL) * CELL,
        Math.round((-lid - 4 - i) / CELL) * CELL,
        CELL,
        CELL,
      );
    }
  on.fillStyle(toneOf(light)).fillRect(-12, -14, 6, 8).fillRect(8, 8, 4, 4);
}

/** The painted moon, less what has come off, `gone` from 0 to 1: from below, where the ink came up. */
function drawMoon(on: Phaser.GameObjects.Graphics, gone: number): void {
  const { radius, tones } = SCREEN_MOON.moon;
  on.clear();
  for (let y = -radius; y < radius; y += CELL) {
    const round = Math.round(disc(y, radius) / CELL) * CELL;
    for (let x = -round; x < round; x += CELL) {
      const holds = 0.5 - y / (radius * 3.2) + (noise(x, y, 15, 398) - 0.5) * 0.9;
      if (holds < gone * 1.5 - 0.25) continue;
      const lit = noise(x, y, 24, 399);
      const tone = Math.hypot(x, y) > radius - 3 ? tones[2] : tones[lit > 0.62 ? 1 : 0];
      on.fillStyle(toneOf(tone)).fillRect(x, y, CELL, CELL);
    }
  }
}

export const screenMoon: Act = async (stage) => {
  const { scene } = stage;
  const { up, moon, veil, openMs, looksMs, comesOffMs, steps, eye, says } = SCREEN_MOON;
  const { x, y, width, height, centerX, centerY } = scene.cameras.main.worldView;
  const all = scene.add.container(0, 0).setDepth(Number.MAX_SAFE_INTEGER).setAlpha(0);
  const dark = scene.add.rectangle(x, y, width, height, toneOf(eye.ink), veil).setOrigin(0);
  const at = { x: Math.round(centerX), y: Math.round(centerY - up) };
  const screen = scene.add.graphics().setPosition(at.x, at.y);
  drawScreen(screen);
  const [under, over] = [scene.add.graphics(), scene.add.graphics()].map((layer) =>
    layer.setPosition(at.x + moon.x, at.y + moon.y),
  );
  if (under === undefined || over === undefined) return;
  drawEye(under);
  drawMoon(over, 0);
  all.add([dark, screen, under, over]);
  scene.tweens.add({ targets: all, alpha: 1, duration: openMs });
  await stage.wait(openMs + looksMs / 2);
  await stage.say({ id: says.under });

  playSfx(scene, 'reveal');
  let drawn = 0;
  await new Promise<void>((resolve) => {
    scene.tweens.addCounter({
      from: 0,
      to: steps,
      duration: comesOffMs,
      ease: 'Sine.easeInOut',
      onUpdate: (counter) => {
        const step = Math.floor(counter.getValue() ?? steps);
        if (step === drawn) return;
        drawn = step;
        drawMoon(over, step / steps);
      },
      onComplete: () => resolve(),
    });
  });
  over.clear();
  await stage.wait(looksMs);
  await stage.say({ id: says.eye });
  scene.tweens.add({ targets: all, alpha: 0, duration: openMs });
  await stage.wait(openMs);
  all.destroy();
};
