/** The end of year 5 (docs/year-5.md, steps 12 and 13): the exam, the last meal, the door. */
import Phaser from 'phaser';
import { ANSWER, COUNT, LOST, NOT_HOME, RANKS_PART, TOMORROW } from '../../../data/tomorrow';
import { hushMusic } from '../../audio/music';
import { playSfx } from '../../audio/playSfx';
import { hexNumber } from '../../core/art/pixels';
import type { TilePoint } from '../../core/movement/Walker';
import { TILE } from '../../core/scale';
import { ROOM_DARK_DEPTH, SHEET_COLUMN } from '../sheets';
import { untied } from './silent';
import type { Act, ActStage } from './stage';

type Image = Phaser.GameObjects.Image;

async function shakes(stage: ActStage, one: Image): Promise<void> {
  const { px, everyMs, times } = LOST.tremble;
  const { x } = one;
  for (let i = 0; i < times; i++) {
    one.setX(x + (i % 2 === 0 ? px : -px));
    await stage.wait(everyMs);
  }
  one.setX(x);
}

/** Its ofuda off, without a start: one loop wrong, and all is to do again. */
export const lostUntied: Act = async (stage) => {
  const { scene } = stage;
  const one = stage.ofTheCrowd(LOST.area);
  if (one === null) return;
  let startled = false;
  const paper = await untied(stage, one, LOST.kind, () => {
    startled = true;
  });
  if (paper === null) {
    if (startled) await shakes(stage, one);
    await stage.say({ id: startled ? LOST.startled : LOST.lets });
    stage.notYet();
    return;
  }
  for (const id of LOST.says) await stage.say({ id });
  // It comes behind the shiki, where it walks from then on.
  const [, shiki] = stage.everyone();
  if (shiki === undefined) return;
  await new Promise<void>((done) => {
    scene.tweens.add({
      targets: one,
      x: shiki.x,
      y: shiki.y + TILE / 2,
      duration: LOST.joinMs,
      onComplete: () => done(),
    });
  });
  one.setVisible(false);
};

export const notItsHome: Act = async (stage) => {
  const { speed, column, mouth, sits, tomo, look, looksMs, waitMs, says } = NOT_HOME;
  const lost = stage.takeCompanion();
  const keeper = stage.standing('keeper');
  if (lost === null) return;
  const actor = { sprite: lost.sprite, sheet: lost.npc.sheet };
  const from = lost.follower.tile;
  stage.turn('down');
  const camera = stage.scene.cameras.main;
  camera.stopFollow();
  camera.pan(look.x * TILE, look.y * TILE, look.ms, 'Sine.easeInOut');
  await stage.walk(actor, [{ x: column, y: from.y }, { x: column, y: mouth.y }, mouth], speed);
  actor.sprite.setFrame(SHEET_COLUMN.up);
  await stage.say({ id: says.there });
  for (const way of ['left', 'up', 'right', 'up', 'down'] as const) {
    actor.sprite.setFrame(SHEET_COLUMN[way]);
    await stage.wait(looksMs);
  }
  await stage.walk(actor, [sits], speed);
  actor.sprite.setFrame(SHEET_COLUMN.down);
  await stage.say({ id: says.not });
  await stage.wait(waitMs);
  if (keeper !== null) {
    await stage.walk(keeper, [tomo], speed);
    keeper.sprite.setFrame(SHEET_COLUMN.down);
  }
  await stage.wait(waitMs);
  await stage.say({ id: says.tomo });
  await stage.wait(waitMs);
  await stage.say({ id: says.nobody });
};

export const kikuCounts: Act = async (stage) => {
  const { waitMs, counts, stopMs, after } = COUNT;
  for (const [i, id] of counts.entries()) {
    await stage.say({ id });
    await stage.wait(waitMs * (0.4 + i * 0.4));
  }
  await stage.wait(stopMs);
  for (const id of after) await stage.say({ id });
};

/** Moonlight from under the door, down its steps, then in bands along the floor. */
function moonUnder(
  scene: Phaser.Scene,
  moon: typeof TOMORROW.moon | typeof ANSWER.moon,
): Phaser.GameObjects.Graphics {
  const { x, y, sill, end, long, steps, tone, alpha } = moon;
  const beam = scene.add
    .graphics()
    .setDepth(ROOM_DARK_DEPTH + 1)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setAlpha(0);
  const bands = 6;
  const caught = (at: number): number => {
    if (at >= steps.to) return 1;
    const onEdge = steps.from.some((edge) => at >= edge && at < edge + steps.edge);
    return onEdge ? steps.onEdge : steps.onFace;
  };
  for (let row = 0; row < long; row += 2) {
    const t = row / long;
    const wide = Math.round((sill + (end - sill) * t) / 2) * 2;
    beam
      .fillStyle(hexNumber(tone), alpha * caught(y + row) * (1 - Math.floor(t * bands) / bands))
      .fillRect(Math.round(x - wide / 2), y + row, wide, 2);
  }
  return beam;
}

export const shikiLies: Act = async (stage) => {
  const { scene, progress } = stage;
  const { lies, row, sides, speed, hushMs, waitMs, press, calls, sees, moon, noteMs } = TOMORROW;
  if (progress.house === null) return;
  const fade = (from: number, to: number, ms: number, each: (value: number) => void) =>
    new Promise<void>((done) => {
      scene.tweens.addCounter({
        from,
        to,
        duration: ms,
        onUpdate: (tween) => each(tween.getValue() ?? to),
        onComplete: () => done(),
      });
    });
  stage.turn('up');
  void fade(1, 0, hushMs, (level) => hushMusic(scene, level));
  const { shiki, player } = stage.shikiRests();
  const tileOf = (sprite: Phaser.GameObjects.Sprite): TilePoint => ({
    x: Math.floor(sprite.x / TILE),
    y: Math.floor(sprite.y / TILE),
  });
  // Round the player, then up to the door.
  const [from, stands] = [tileOf(shiki), tileOf(player)];
  const at = { x: stands.x === sides[0] ? sides[1] : sides[0], y: row };
  const sheet = progress.shiki;
  if (sheet === null) return;
  await stage.walk({ sprite: shiki, sheet }, [{ x: at.x, y: from.y }, at], speed);
  shiki.setFrame(SHEET_COLUMN.up);
  await stage.wait(waitMs);
  stage.breathes(shiki, false);
  shiki.setVisible(false);
  const laid = stage.addActor(lies[progress.house], at);
  laid.sprite.setFrame(SHEET_COLUMN.left);
  stage.breathes(laid.sprite, true);
  await stage.wait(waitMs);
  for (const id of calls) {
    await stage.gesture(press, 'prompt.call', () => {});
    await stage.wait(waitMs);
    await stage.say({ id });
  }
  await stage.wait(waitMs);
  await stage.say({ id: sees });

  const beam = moonUnder(scene, TOMORROW.moon);
  stage.plays('door');
  hushMusic(scene, 1);
  const note = stage.wait(noteMs);
  await fade(0, 1, moon.ms, (level) => beam.setAlpha(level));
  await stage.say({ id: TOMORROW.noMoon });
  await note;
  await stage.say({ id: TOMORROW.word });
  await stage.wait(TOMORROW.endMs);
};

/** They stood in the way: they step aside, all at once, without a sound but their heads. */
export const ranksPart: Act = async (stage) => {
  const { px, within, waitMs, ms } = RANKS_PART;
  const [player] = stage.everyone();
  if (player === undefined) return;
  const near = stage
    .crowd()
    .filter((one) => Phaser.Math.Distance.BetweenPoints(one, player) < within);
  const aside = near.map((one) => {
    const { x, y } = one;
    // Nearer the lane by its shortest side: from the south of the court, from the sides of the hall.
    const across = Math.abs(y - player.y) < Math.abs(x - player.x);
    one.setPosition(
      across ? x + Math.sign(player.x - x) * px : x,
      across ? y : y + Math.sign(player.y - y) * px,
    );
    return { one, x, y };
  });
  await stage.wait(waitMs);
  playSfx(stage.scene, 'heads');
  await Promise.all(
    aside.map(
      ({ one, x, y }) =>
        new Promise<void>((done) => {
          stage.scene.tweens.add({ targets: one, x, y, duration: ms, onComplete: () => done() });
        }),
    ),
  );
};

/** Whoever sits there says nothing: he looks at the door, and the player does too. */
export const hoshiPoints: Act = async (stage) => {
  const sensei = stage.standing('sensei');
  await stage.wait(ANSWER.waitMs / 2);
  sensei?.sprite.setFrame(SHEET_COLUMN.left);
  await stage.wait(ANSWER.waitMs);
};

export const onlyAnswer: Act = async (stage) => {
  const { scene, progress } = stage;
  const { npc, moon, waitMs, speed, lifts, comes, voice, looks, silenceMs, noteMs } = ANSWER;
  const lying = stage.standing(npc);
  const [player] = stage.everyone();
  const sheet = progress.shiki;
  if (lying === null || player === undefined || sheet === null) return;
  stage.turn('up');
  const beam = moonUnder(scene, moon);
  scene.tweens.add({ targets: beam, alpha: 1, duration: moon.ms });
  await stage.wait(moon.ms);
  await stage.gesture(TOMORROW.press, 'prompt.call', () => {});
  await stage.wait(waitMs);
  await stage.say({ id: lifts });
  // It could have stayed.
  await stage.wait(waitMs);
  lying.sprite.setVisible(false);
  const shiki = stage.addActor(sheet, lying.tile);
  shiki.sprite.setFrame(SHEET_COLUMN.down);
  stage.breathes(shiki.sprite, true);
  await stage.wait(waitMs);
  await stage.say({ id: comes });
  // Along the door, then down to the player's side.
  const at = { x: Math.floor(player.x / TILE), y: Math.floor(player.y / TILE) };
  const beside = at.x + (at.x >= lying.tile.x ? -1 : 1);
  await stage.walk(
    shiki,
    [
      { x: beside, y: lying.tile.y },
      { x: beside, y: at.y - 1 },
    ],
    speed,
  );
  shiki.sprite.setFrame(SHEET_COLUMN.up);
  await stage.wait(waitMs / 2);
  await stage.say({ id: voice });
  await stage.wait(waitMs);
  shiki.sprite.setFrame(SHEET_COLUMN[beside < at.x ? 'right' : 'left']);
  await stage.wait(waitMs);
  await stage.say({ id: looks });
  await stage.wait(silenceMs);
  await stage.walk(shiki, [{ x: beside, y: at.y }], speed);
  shiki.sprite.setFrame(SHEET_COLUMN.down);
  stage.turn('down');
  await stage.wait(waitMs);
  await stage.say({ id: ANSWER.repeats });
  stage.plays('tomorrow');
  hushMusic(scene, 1);
  await stage.wait(noteMs);
  await stage.say({ id: ANSWER.word });
  await stage.wait(ANSWER.endMs);
};
