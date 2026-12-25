import type Phaser from 'phaser';
import { CREATURE_REST } from '../../../data/gait';
import { LANTERNS_OUT, SHIKI_DREAMS } from '../../../data/lanterns';
import { TILE } from '../screen';
import { frameAt, SHEET_COLUMN } from '../sheets';
import { toneOf } from './mirage';
import type { Act } from './stage';

interface Floating {
  readonly on: Phaser.GameObjects.Container;
  readonly glow: Phaser.GameObjects.Graphics;
}

/** A paper lantern on its bit of wood, and its light on the water: drawn, it takes none of the lights. */
function drawLantern(scene: Phaser.Scene): Floating {
  const { paper, heart, glow: light, wood, line } = LANTERNS_OUT;
  const glow = scene.add.graphics().setBlendMode('ADD');
  // Wider than high: it lies on the water.
  for (const [half, alpha] of [
    [34, 0.07],
    [24, 0.09],
    [15, 0.12],
  ] as const) {
    glow.fillStyle(toneOf(light), alpha);
    glow
      .fillRect(-half + 4, -half / 2, half * 2 - 8, half)
      .fillRect(-half, -half / 4, half * 2, half / 2);
  }
  const body = scene.add.graphics();
  body.fillStyle(toneOf(line)).fillRect(-7, -14, 14, 17).fillRect(-9, 1, 18, 4);
  body.fillStyle(toneOf(wood)).fillRect(-8, 2, 16, 2);
  body.fillStyle(toneOf(paper)).fillRect(-6, -13, 12, 14);
  body.fillStyle(toneOf(heart)).fillRect(-3, -9, 6, 8);
  body.fillStyle(toneOf(wood)).fillRect(-6, -13, 1, 14).fillRect(5, -13, 1, 14);
  return { on: scene.add.container(0, 0, [glow, body]), glow };
}

const over = (scene: Phaser.Scene, tween: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> =>
  new Promise((resolve) => {
    scene.tweens.add({ ...tween, onComplete: () => resolve() });
  });

/** Set on the water, gone with the stream; then, with no wind, they stop, and come back. */
export const lanternsReturn: Act = async (stage) => {
  const { scene } = stage;
  const { eye, sent, everyMs, fadeMs, driftMs, stillMs, row, backMs, pulse, breathMs, says } =
    LANTERNS_OUT;
  const camera = scene.cameras.main;
  camera.stopFollow();
  camera.pan(camera.midPoint.x, eye.y * TILE, eye.ms, 'Sine.easeInOut');
  await stage.wait(eye.ms);
  await stage.say({ id: says.set });
  const floating = sent.map(({ from }) => {
    const lantern = drawLantern(scene);
    // On the water, under whoever stands on the pier.
    lantern.on
      .setPosition(from.x * TILE, from.y * TILE)
      .setAlpha(0)
      .setDepth(0.5);
    return lantern;
  });
  const [first, tilting, his, ...others] = floating;
  if (first === undefined || tilting === undefined || his === undefined) return;
  const set = ({ on }: Floating): Promise<void> =>
    over(scene, { targets: on, alpha: 1, duration: fadeMs });
  await set(first);
  await set(tilting);
  await stage.say({ id: says.tilts });
  await stage.say({ id: says.ren });
  await set(his);
  await Promise.all(
    others.map(async (lantern, i) => {
      await stage.wait(i * everyMs);
      await set(lantern);
    }),
  );
  await Promise.all(
    floating.map(({ on }, i) => {
      const to = sent[i]?.to;
      if (to === undefined) return;
      // Slower and slower, to a stop.
      return over(scene, {
        targets: on,
        x: Math.round(to.x * TILE),
        y: Math.round(to.y * TILE),
        duration: driftMs,
        ease: 'Cubic.easeOut',
      });
    }),
  );
  await stage.wait(stillMs);
  await stage.say({ id: says.stop });
  // Each to the nearest place of the row: none crosses another.
  const inOrder = [...floating].sort((a, b) => a.on.x - b.on.x);
  const middle = (sent[0].from.x + 0.4) * TILE;
  await Promise.all(
    inOrder.map(({ on }, i) =>
      over(scene, {
        targets: on,
        x: Math.round(middle + (i - (inOrder.length - 1) / 2) * row.apart * TILE),
        y: row.y * TILE,
        duration: backMs,
        ease: 'Sine.easeInOut',
      }),
    ),
  );
  scene.tweens.add({
    targets: floating.map(({ glow }) => glow),
    scale: 1 + pulse,
    duration: breathMs / 2,
    ease: 'Sine.easeInOut',
    yoyo: true,
    repeat: -1,
  });
  await stage.say({ id: says.turn });
};

/** It does not look at them: it falls asleep against the player, and stirs as one dreams. */
export const shikiDreams: Act = async (stage) => {
  const { scene } = stage;
  const { at, middle, nestlesMs, stirPx, stirEveryMs, lastsMs, says } = SHIKI_DREAMS;
  await stage.say({ id: says.stays });
  const { shiki, player } = stage.shikiRests();
  // On the planks, never over the water.
  const side = player.x < middle * TILE ? 1 : -1;
  await over(scene, {
    targets: shiki,
    x: player.x + at.x * side,
    y: player.y + at.y,
    duration: nestlesMs,
    ease: 'Sine.easeInOut',
  });
  shiki.setDepth(player.depth + 1);
  const eyesShut = frameAt(side > 0 ? SHEET_COLUMN.left : SHEET_COLUMN.right, CREATURE_REST.blink);
  shiki.setFrame(eyesShut);
  await stage.say({ id: says.sleeps });
  const x = Math.round(shiki.x);
  scene.time.addEvent({
    delay: stirEveryMs / 6,
    loop: true,
    callback: () => {
      const beat = Math.floor(scene.time.now / (stirEveryMs / 6)) % 12;
      shiki.setX(beat < 4 ? x + (beat % 2 === 0 ? stirPx : 0) : x);
    },
  });
  await stage.wait(lastsMs);
  await stage.say({ id: says.dreams });
};
