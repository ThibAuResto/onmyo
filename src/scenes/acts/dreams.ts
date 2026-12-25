import type Phaser from 'phaser';
import { DREAM_HILL, DREAM_MOON } from '../../../data/dream';
import { DreamMoon } from '../DreamMoon';
import { TILE } from '../screen';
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
