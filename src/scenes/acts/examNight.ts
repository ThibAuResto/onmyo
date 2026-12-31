/** The exam of year 6 (docs/year-6.md, step 12): the five who hide, and the count. */
import { BELLS } from '../../../data/bells';
import { COMES_OUT, COUNTING, LITTLE_ONES } from '../../../data/examNight';
import { hushMusic } from '../../audio/music';
import { playSfx } from '../../audio/playSfx';
import { TILE } from '../../core/scale';
import type { Act, ActStage } from './stage';

/** Akari burns by one of them: they come out of where they were. */
const comesOut = async (
  stage: ActStage,
  { npc, sheet, at }: (typeof LITTLE_ONES)[number],
): Promise<void> => {
  const { waitMs, ms, thenMs } = COMES_OUT;
  await stage.wait(waitMs);
  const little = stage.addActor(sheet, at);
  little.sprite.setAlpha(0);
  stage.actors.set(npc, little);
  await new Promise<void>((done) => {
    stage.scene.tweens.add({
      targets: little.sprite,
      alpha: 1,
      duration: ms,
      onComplete: () => done(),
    });
  });
  await stage.wait(thenMs);
};

const [garden, dorm, classroom, shrine, woods] = LITTLE_ONES;
export const littleGarden: Act = (stage) => comesOut(stage, garden);
export const littleDorm: Act = (stage) => comesOut(stage, dorm);
export const littleClass: Act = (stage) => comesOut(stage, classroom);
export const littleShrine: Act = (stage) => comesOut(stage, shrine);
export const littleWoods: Act = (stage) => comesOut(stage, woods);

export const countAloud: Act = async (stage) => {
  const { scene } = stage;
  const { look, panMs, waitMs, before, turns, speed, sora, hushMs, silenceMs } = COUNTING;
  const { passed, looksMs, missing } = COUNTING;
  const { main } = scene.cameras;
  const hush = (from: number, to: number): Promise<void> =>
    new Promise((done) => {
      scene.tweens.addCounter({
        from,
        to,
        duration: hushMs,
        onUpdate: (counter) => hushMusic(scene, counter.getValue() ?? to),
        onComplete: () => done(),
      });
    });
  main.stopFollow();
  main.pan((look.x + 0.5) * TILE, look.y * TILE, panMs, 'Sine.easeInOut');
  await stage.wait(panMs);
  await stage.say({ id: before });
  for (const { npc, says } of turns) {
    // One after the other, by the player's own voice.
    await stage.gesture(BELLS.press, 'prompt.count', () => {});
    playSfx(scene, 'confirm');
    const little = stage.standing(npc);
    if (little !== null)
      await stage.walk(little, [{ x: little.tile.x, y: little.tile.y + 1 }], speed);
    await stage.say({ id: says });
  }
  await stage.wait(waitMs);
  void hush(1, 0);
  await stage.say({ id: sora });
  await stage.wait(silenceMs);
  await hush(0, 1);
  for (const id of passed) await stage.say({ id });
  main.pan(scene.cameras.main.midPoint.x, stage.everyone()[0]?.y ?? 0, panMs, 'Sine.easeInOut');
  stage.turn('left');
  await stage.wait(looksMs);
  stage.watchPlayer();
  await stage.say({ id: missing });
};
