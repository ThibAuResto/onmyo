import Phaser from 'phaser';
import { isPerson, type SheetKey } from '../../../data/characters';
import { DREAM_HILL, DREAM_MOON, DREAM_PROMISE, DREAM_VISITORS } from '../../../data/dream';
import { PERSON_CYCLES } from '../../../data/gait';
import { DreamMoon } from '../DreamMoon';
import { hash } from '../../core/art/noise';
import { snapToArt, TILE } from '../screen';
import { frameAt, SHEET_COLUMN } from '../sheets';
import { toneOf } from './mirage';
import type { Act } from './stage';
import { tremble } from './tremors';

export const over = (
  scene: Phaser.Scene,
  tween: Phaser.Types.Tweens.TweenBuilderConfig,
): Promise<void> =>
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

/** People and beasts, dark on the snow, who come along the shore from the right: `shore` is its height, in px. */
function visitors(
  scene: Phaser.Scene,
  who: readonly { readonly sheet: SheetKey; readonly x: number; readonly y: number }[],
  shore: number,
) {
  const { shape, alpha, from, speed, stepMs } = DREAM_VISITORS;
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
      snapToArt(shore),
      // The farther ones first.
      [...all].sort((a, b) => a.y - b.y).map(({ sprite }) => sprite),
    )
    .setDepth(shore)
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
    /** Each of them, in their order. */
    sprites: all.map(({ sprite }) => sprite),
    /** They walk in from the right, up to there, in px. */
    async comeTo(to: number): Promise<void> {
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

/** Where they touch her, light, still out. */
function drawGlow(
  scene: Phaser.Scene,
  { tone, radius }: { readonly tone: string; readonly radius: number },
): Phaser.GameObjects.Graphics {
  const glow = scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER).setAlpha(0);
  for (const share of [1, 0.72, 0.46])
    glow.fillStyle(toneOf(tone), 0.14).fillCircle(0, 0, radius * share);
  return glow;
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

  const { file, comeTo } = visitors(scene, DREAM_VISITORS.who, DREAM_VISITORS.shoreY * TILE);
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
    await comeTo(stop * TILE);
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
      const glow = drawGlow(scene, touch).setPosition(x, y - 6);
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

/** A back goes by under the ice, from one side of the picture to the other: a shape, never whole. */
async function backPasses(scene: Phaser.Scene): Promise<void> {
  const { tone, alpha, half, high, from, ms } = DREAM_PROMISE.back;
  const { centerX, centerY } = scene.cameras.main.worldView;
  // On the ice, under whoever stands on it.
  const back = scene.add.graphics().setDepth(-0.3).setAlpha(0).fillStyle(toneOf(tone));
  for (let row = -high; row <= high; row += 2) {
    const wide = half * Math.sqrt(1 - (row / (high + 1)) ** 2);
    // Its fin, then the long tail that follows.
    back.fillRect(Math.round(-wide), row, Math.round(wide * 1.9), 2);
    if (row < 0) back.fillRect(Math.round(-30 - row * 1.4), row - high, 46, 2);
    if (Math.abs(row) < high / 2) {
      const end = Math.round(-wide) + Math.round(wide * 1.9);
      back.fillRect(end, row, Math.round(half * 0.8 + 150 - Math.abs(row) * 6) - end, 2);
    }
  }
  const y = Math.round(centerY + TILE);
  back.setPosition(centerX + from, y);
  scene.tweens.add({ targets: back, alpha, duration: ms / 4, yoyo: true, hold: ms / 2 });
  await over(scene, {
    targets: back,
    x: centerX - from,
    duration: ms,
    ease: 'Sine.easeInOut',
    onUpdate: () => back.setX(Math.round(back.x)),
  });
  back.destroy();
}

/** The hill, that night: snow under a moon that is no moon. */
function drawNight(scene: Phaser.Scene, width: number, height: number) {
  const { sky, snow } = DREAM_PROMISE;
  const night = scene.add.graphics().fillStyle(toneOf(sky)).fillRect(0, 0, width, height);
  const top = Math.round(height * snow.at);
  for (let x = 0; x < width; x += 2) {
    const y = top - Math.round(Math.sin((x / width) * Math.PI) * snow.rise);
    night.fillStyle(toneOf(snow.light)).fillRect(x, y, 2, 3);
    night.fillStyle(toneOf(snow.tone)).fillRect(x, y + 3, 2, height - y);
    // The snow blown in waves, darker as it goes down.
    for (const [i, below] of snow.waves.entries()) {
      const wave = Math.sin(x * 0.013 + i * 2.1) * 9 + Math.sin(x * 0.041 + i) * 4;
      const from = Math.round((y + below + wave) / 2) * 2;
      night.fillStyle(toneOf(snow.shade), snow.shadeAlpha).fillRect(x, from, 2, height - from);
    }
  }
  for (let i = 0; i < snow.stars; i++)
    night
      .fillStyle(toneOf(snow.light), 0.3 + hash(i, 1, 395) * 0.6)
      .fillRect(Math.round(hash(i, 2, 395) * width), Math.round(hash(i, 3, 395) * top * 0.8), 2, 2);
  return night;
}

/** One leaf of the door: planks, and the bars across them. */
function drawLeaf(scene: Phaser.Scene, width: number, height: number) {
  const { wood, plank, seam } = DREAM_PROMISE.door;
  const leaf = scene.add.graphics().fillStyle(toneOf(wood)).fillRect(0, 0, width, height);
  for (let x = 0; x < width; x += 40)
    leaf
      .fillStyle(toneOf(plank))
      .fillRect(x, 0, 2, height)
      .fillStyle(toneOf(seam))
      .fillRect(x + 2, 0, 2, height);
  for (const at of [0.14, 0.72])
    leaf.fillStyle(toneOf(plank)).fillRect(0, Math.round(height * at), width, 16);
  return leaf.fillRect(0, 0, 4, height).fillRect(width - 4, 0, 4, height);
}

/** The stone as it rolls, `turn` radians on: round, lit from above, its scars turning with it. */
function drawStone(on: Phaser.GameObjects.Graphics, turn: number): void {
  const { tones, radius } = DREAM_PROMISE.stone;
  const [ink, dark, body, light] = tones;
  on.clear();
  for (let row = -radius; row <= radius; row += 2) {
    // Each tone a smaller circle, nearer the light.
    for (const [tone, size, off] of [
      [ink, 1, 0],
      [dark, 0.96, 0],
      [body, 0.8, 0.12],
      [light, 0.5, 0.3],
    ] as const) {
      const half = Math.sqrt((radius * size) ** 2 - (row + radius * off) ** 2);
      if (!(half > 0)) continue;
      on.fillStyle(toneOf(tone)).fillRect(
        Math.round((-half - radius * off) / 2) * 2,
        row,
        Math.round(half) * 2,
        2,
      );
    }
  }
  for (let i = 0; i < 7; i++) {
    const [angle, far] = [turn + i * 2.4, radius * (0.25 + (i % 4) * 0.17)];
    on.fillStyle(toneOf(i % 2 === 0 ? dark : ink)).fillRect(
      Math.round((Math.cos(angle) * far) / 2) * 2,
      Math.round((Math.sin(angle) * far) / 2) * 2,
      10 - (i % 3) * 2,
      4,
    );
  }
}

/** How far the vision goes past the picture, in px. */
const VISION_EDGE = 8;

/** Awake, on the ice: she holds out her hand to her friends, and they do not let go. */
export const dreamPromise: Act = async (stage) => {
  const { scene } = stage;
  const {
    sky,
    moon: moonAt,
    who,
    shoreY,
    sleeve,
    touch,
    leaves,
    door,
    stone,
    says,
  } = DREAM_PROMISE;
  tremble(scene, DREAM_PROMISE.tremor);
  const passes = backPasses(scene);
  await stage.wait(DREAM_PROMISE.back.ms / 2);
  await stage.say({ id: says.back });
  await passes;
  stage.turnShiki('up');
  await stage.wait(DREAM_PROMISE.stillMs);
  await stage.say({ id: says.stops });

  // Wider than the picture on every side: the ground still shakes under it.
  const { x: viewX, y: viewY, width: seen, height: tall } = scene.cameras.main.worldView;
  const [width, height] = [seen + VISION_EDGE * 2, tall + VISION_EDGE * 2];
  const middle = Math.round(width / 2);
  const down = (share: number): number => Math.round(height * share);
  const vision = scene.add
    .container(Math.round(viewX) - VISION_EDGE, Math.round(viewY) - VISION_EDGE)
    .setDepth(Number.MAX_SAFE_INTEGER)
    .setAlpha(0);
  const moon = new DreamMoon(scene).setPosition(middle, down(moonAt.y));
  const friends = visitors(scene, who, down(shoreY));
  friends.file.setX(width + TILE * 2);
  vision.add([drawNight(scene, width, height), moon, friends.file]);
  await over(scene, { targets: vision, alpha: 1, duration: DREAM_PROMISE.openMs });
  await friends.comeTo(middle);

  const hand = { x: middle + sleeve.x, y: down(sleeve.y) };
  const far = DREAM_HILL.sleeve.from;
  const arm = drawSleeve(scene).setPosition(hand.x + far * 0.7, hand.y - far * 1.4);
  const glow = drawGlow(scene, touch).setPosition(hand.x, hand.y);
  // Behind them: it is to them that she bends down.
  vision.addAt(arm, 2).addAt(glow, 3);
  await over(scene, {
    targets: arm,
    ...hand,
    duration: sleeve.downMs,
    ease: 'Sine.easeOut',
    onUpdate: () => arm.setPosition(Math.round(arm.x), Math.round(arm.y)),
  });
  await stage.say({ id: says.hand });
  await over(scene, { targets: glow, alpha: 1, duration: touch.ms, ease: 'Sine.easeOut' });
  const apart = friends.sprites.at(-1);
  if (apart !== undefined)
    await over(scene, {
      targets: apart,
      x: apart.x + leaves.by,
      duration: leaves.ms,
      ease: 'Linear',
      onUpdate: () => apart.setX(Math.round(apart.x)),
    });
  await stage.say({ id: says.taken });

  scene.tweens.add({ targets: [arm, glow], alpha: 0, duration: DREAM_PROMISE.foldMs });
  await over(scene, {
    targets: moon,
    open: 0.02,
    duration: DREAM_PROMISE.foldMs,
    ease: 'Sine.easeIn',
  });
  const half = width - middle;
  const leaf = [
    { from: -half, to: 0 },
    { from: width, to: middle },
  ].map(({ from, to }) => ({ drawn: drawLeaf(scene, half, height).setX(from), to }));
  vision.add(leaf.map(({ drawn }) => drawn));
  await Promise.all(
    leaf.map(({ drawn, to }) =>
      over(scene, {
        targets: drawn,
        x: to,
        duration: door.ms,
        ease: 'Sine.easeIn',
        onUpdate: () => drawn.setX(Math.round(drawn.x)),
      }),
    ),
  );
  const rolling = scene.add.graphics().setPosition(middle + stone.from, down(stone.y));
  vision.add(rolling);
  drawStone(rolling, 0);
  tremble(scene, { shake: DREAM_PROMISE.tremor.shake, ms: stone.ms });
  await over(scene, {
    targets: rolling,
    x: middle,
    duration: stone.ms,
    ease: 'Sine.easeOut',
    onUpdate: () => {
      rolling.setX(Math.round(rolling.x));
      drawStone(rolling, (rolling.x - middle) / stone.radius);
    },
  });
  await stage.say({ id: says.shut });
  const veil = scene.add.rectangle(0, 0, width, height, toneOf(sky)).setOrigin(0).setAlpha(0);
  vision.add(veil);
  await over(scene, { targets: veil, alpha: 1, duration: DREAM_PROMISE.openMs });
  await stage.say({ id: says.tomorrow });
};
