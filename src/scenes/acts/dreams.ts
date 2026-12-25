import Phaser from 'phaser';
import { isPerson } from '../../../data/characters';
import { DREAM_HILL, DREAM_MOON, DREAM_VISITORS } from '../../../data/dream';
import { PERSON_CYCLES } from '../../../data/gait';
import { DreamMoon } from '../DreamMoon';
import { snapToArt, TILE } from '../screen';
import { frameAt, SHEET_COLUMN } from '../sheets';
import { toneOf } from './mirage';
import type { Act } from './stage';

const over = (scene: Phaser.Scene, tween: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> =>
  new Promise((resolve) => {
    scene.tweens.add({ ...tween, onComplete: () => resolve() });
  });

/**
 * A sleeve of light, hanging, and the arm of it going up out of the picture:
 * never the hand, never who wears it (docs/year-4.md). Its origin is the middle of the hem.
 */
function drawSleeve(scene: Phaser.Scene): Phaser.GameObjects.Graphics {
  const { cloth, fold, band, half, hangs, arm, alpha } = DREAM_HILL.sleeve;
  const sleeve = scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER);
  const [plain, shade, gold] = [toneOf(cloth), toneOf(fold), toneOf(band)];
  for (let up = 0; up < scene.scale.height; up += 2) {
    const above = Math.max(0, up - hangs);
    // The bottom corners are round; past the shoulder of the cloth, the arm leans away.
    const corner = up < 22 ? Math.round(22 - Math.sqrt(22 ** 2 - (22 - up) ** 2)) : 0;
    const left = Math.round(-half + corner + above * arm.leans + Math.min(above, 40) * 0.5);
    const right = Math.round(half - corner + above * (arm.leans + arm.widens));
    const row = (tone: number, x: number, width: number, share = 1): void => {
      sleeve.fillStyle(tone, alpha * share).fillRect(x, -up, width, 2);
    };
    // A breath of light round it.
    for (const [out, share] of [
      [12, 0.1],
      [5, 0.16],
    ] as const)
      row(plain, left - out, right - left + out * 2, share);
    row(up >= 10 && up < 20 ? gold : plain, left, right - left);
    for (const at of [0.24, 0.52, 0.78]) {
      const x = left + (right - left) * at + Math.sin(up * 0.03 + at * 9) * 5;
      if (up > 26) row(shade, Math.round(x), 3);
    }
  }
  // Three crescents, woven in: the school will keep them.
  for (const [x, up] of [
    [-34, 66],
    [18, 96],
    [-12, 138],
  ] as const)
    for (let y = -10; y <= 10; y += 2) {
      const outer = Math.round(Math.sqrt(121 - y * y));
      const inner = Math.round(Math.sqrt(Math.max(0, 81 - y * y)));
      sleeve.fillStyle(gold, alpha).fillRect(x - outer, y - up, Math.max(2, outer - inner + 5), 2);
    }
  return sleeve;
}

/** Someone too big to be seen plays with the moon in the pond, and the shiki is not afraid. */
export const dreamHill: Act = async (stage) => {
  const { scene } = stage;
  const { eye, sleeve, plays, playMs, shadow, blink, afterMs, says } = DREAM_HILL;
  const moon = DreamMoon.of(scene);
  if (moon === null) return;
  const camera = scene.cameras.main;
  stage.turn('up');
  camera.stopFollow();
  camera.pan(eye.x * TILE, eye.y * TILE, eye.ms, 'Sine.easeInOut');
  await stage.wait(eye.ms);

  const [x, y] = [DREAM_MOON.at.x * TILE + 40, DREAM_MOON.at.y * TILE + 10];
  const arm = drawSleeve(scene).setPosition(x + sleeve.from * 0.7, y - sleeve.from * 1.4);
  const whole = { onUpdate: () => arm.setPosition(Math.round(arm.x), Math.round(arm.y)) };
  await over(scene, {
    targets: arm,
    x,
    y,
    duration: sleeve.downMs,
    ease: 'Sine.easeOut',
    ...whole,
  });
  await stage.say({ id: says.sleeve });
  for (let i = 0; i < plays; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    scene.tweens.add({ targets: moon, stirred: 1, duration: playMs * 0.3, yoyo: true, hold: 300 });
    await over(scene, {
      targets: arm,
      x: x + side * 46,
      y: y + 12,
      duration: playMs / 2,
      yoyo: true,
      ease: 'Sine.easeInOut',
      ...whole,
    });
  }
  await stage.say({ id: says.game });
  scene.tweens.add({ targets: moon, stirred: 0, duration: 900 });
  await over(scene, {
    targets: arm,
    x: x + sleeve.from * 0.7,
    y: y - sleeve.from * 1.4,
    alpha: 0,
    duration: sleeve.upMs,
    ease: 'Sine.easeIn',
    ...whole,
  });
  arm.destroy();

  // Its shadow alone, wider than the hill, comes and does not go.
  const { width, height } = camera.worldView;
  const dark = scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER).fillStyle(0x0b1022, 1);
  for (let row = 0; row < height + 80; row += 4)
    dark.fillRect(Math.round(Math.sin(row * 0.012) * 90), row, width + 400, 4);
  dark
    .setAlpha(shadow.alpha)
    .setPosition(camera.worldView.x + width + 120, camera.worldView.y - 40);
  const passes = over(scene, {
    targets: dark,
    x: camera.worldView.x - 200,
    duration: shadow.ms,
    ease: 'Linear',
    onUpdate: () => dark.setX(Math.round(dark.x)),
  });
  await stage.wait(shadow.ms * 0.45);
  await stage.say({ id: says.shadow });
  await passes;
  await over(scene, { targets: moon, open: 0.06, duration: blink.shutMs, ease: 'Sine.easeIn' });
  await stage.wait(blink.heldMs);
  await over(scene, { targets: moon, open: 1, duration: blink.openMs, ease: 'Sine.easeOut' });
  await stage.wait(afterMs);
  await stage.say({ id: says.blink });
};

/** Three people and their beasts, dark on the snow, who come along the shore from the right. */
function visitors(scene: Phaser.Scene) {
  const { who, shape, alpha, shoreY, from, speed, stepMs } = DREAM_VISITORS;
  const { rows } = PERSON_CYCLES.walk;
  const all = who.map(({ sheet, x, y }) => ({
    sheet,
    y,
    sprite: scene.add
      .sprite(x, y, sheet, SHEET_COLUMN.left)
      .setTint(toneOf(shape))
      .setTintMode(Phaser.TintModes.FILL),
  }));
  const file = scene.add
    .container(
      0,
      snapToArt(shoreY * TILE),
      // The farther ones first.
      [...all].sort((a, b) => a.y - b.y).map(({ sprite }) => sprite),
    )
    .setDepth(shoreY * TILE)
    .setAlpha(alpha);
  const face = (column: number, step: number | null): void =>
    all.forEach(({ sheet, y, sprite }, i) => {
      if (isPerson(sheet))
        sprite.setFrame(
          frameAt(column, step === null ? 0 : (rows[(step + i * 3) % rows.length] ?? 0)),
        );
      else sprite.setFrame(column).setY(y - (step !== null && (step + i) % 4 < 2 ? 1 : 0));
    });
  return {
    file,
    async comeTo(tileX: number): Promise<void> {
      const to = tileX * TILE;
      file.setX(to + from);
      await over(scene, {
        targets: file,
        x: to,
        duration: (from / speed) * 1000,
        ease: 'Linear',
        onUpdate: (tween) => {
          file.setX(snapToArt(file.x));
          face(SHEET_COLUMN.left, Math.floor(tween.elapsed / stepMs));
        },
      });
      face(SHEET_COLUMN.up, null);
    },
  };
}

/** A bowl of soup, set down at the edge of the water. */
function drawBowl(on: Phaser.GameObjects.Graphics, x: number): void {
  const { clay, shade, y } = DREAM_VISITORS.bowls;
  const [left, top] = [Math.round(x) - 5, Math.round(DREAM_VISITORS.shoreY * TILE + y)];
  on.fillStyle(toneOf(shade)).fillRect(left, top, 10, 6);
  on.fillStyle(toneOf(clay))
    .fillRect(left + 1, top + 1, 8, 3)
    .fillRect(left + 3, top + 4, 4, 1);
}

/** Evening after evening, a little closer: then she bends down, and they touch her. */
export const dreamVisitors: Act = async (stage) => {
  const { scene } = stage;
  const { eye, stops, night, bowls, sleeve, touch, looksMs, says, last } = DREAM_VISITORS;
  const { sleeve: far } = DREAM_HILL;
  const moon = DreamMoon.of(scene);
  if (moon === null) return;
  const camera = scene.cameras.main;
  stage.turn('up');
  camera.stopFollow();
  camera.pan(eye.x * TILE, eye.y * TILE, DREAM_HILL.eye.ms, 'Sine.easeInOut');
  await stage.wait(DREAM_HILL.eye.ms);

  const { file, comeTo } = visitors(scene);
  const { x: viewX, y: viewY, width, height } = camera.worldView;
  const veil = scene.add
    .rectangle(viewX - 8, viewY - 8, width + 16, height + 16, toneOf(night.tone))
    .setOrigin(0)
    .setDepth(Number.MAX_SAFE_INTEGER)
    .setAlpha(0);
  const left = scene.add.graphics().setDepth(DREAM_VISITORS.shoreY * TILE - 1);
  for (const [evening, stop] of stops.entries()) {
    if (evening > 0) {
      await over(scene, { targets: veil, alpha: night.alpha, duration: night.ms });
      file.setX(viewX + width + TILE * 2);
      await over(scene, { targets: veil, alpha: 0, duration: night.ms });
    }
    await comeTo(stop);
    // Left the evening before, they are still there, empty.
    if (evening === 1) for (const at of bowls.at) drawBowl(left, stop * TILE + at);
    await stage.wait(looksMs / 2);
    if (evening < stops.length - 1) {
      // The moon blinks at them: she has seen.
      const { shutMs, heldMs, openMs } = DREAM_HILL.blink;
      await over(scene, { targets: moon, open: 0.06, duration: shutMs, ease: 'Sine.easeIn' });
      await stage.wait(heldMs);
      await over(scene, { targets: moon, open: 1, duration: openMs, ease: 'Sine.easeOut' });
    } else {
      const [x, y] = [DREAM_MOON.at.x * TILE + sleeve.x, DREAM_MOON.at.y * TILE + sleeve.y];
      const arm = drawSleeve(scene).setPosition(x + far.from * 0.7, y - far.from * 1.4);
      const whole = { onUpdate: () => arm.setPosition(Math.round(arm.x), Math.round(arm.y)) };
      await over(scene, {
        targets: arm,
        x,
        y,
        duration: sleeve.downMs,
        ease: 'Sine.easeOut',
        ...whole,
      });
      const glow = scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER);
      for (const share of [1, 0.72, 0.46])
        glow.fillStyle(toneOf(touch.tone), 0.14).fillCircle(x, y - 6, touch.radius * share);
      glow.setAlpha(0);
      await over(scene, { targets: glow, alpha: 1, duration: touch.ms, ease: 'Sine.easeOut' });
      await stage.say({ id: says[evening] ?? last });
      await stage.wait(looksMs);
      await stage.say({ id: last });
      return;
    }
    await stage.say({ id: says[evening] ?? last });
    await stage.wait(looksMs / 2);
  }
};
