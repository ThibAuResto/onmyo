/** The morning after, on the beach (docs/year-7.md, step 13). */
import { AFTERWARDS } from '../../../data/afterwards';
import { SHEET_COLUMN } from '../sheets';
import { TILE } from '../screen';
import { settle } from './barred';
import { over } from './dreams';
import type { Act, ActStage } from './stage';

/** The camera goes to someone, and stops over the words. */
async function lookAt(stage: ActStage, npc: string): Promise<void> {
  const one = stage.standing(npc);
  if (one === null) return;
  const { panMs, down } = AFTERWARDS;
  const { main } = stage.scene.cameras;
  main.stopFollow();
  main.pan(one.sprite.x, one.sprite.y + down * TILE, panMs, 'Sine.easeInOut');
  await stage.wait(panMs);
}

export const lastRoll: Act = async (stage) => {
  let seen = '';
  for (const { npc, says, silenceMs } of AFTERWARDS.roll) {
    if (npc !== seen) await lookAt(stage, npc);
    seen = npc;
    await stage.say({ id: says });
    if (silenceMs !== undefined) await stage.wait(silenceMs);
  }
  stage.watchPlayer();
};

export const renLeaves: Act = async (stage) => {
  const { scene } = stage;
  const { boat, last } = AFTERWARDS;
  const ren = stage.standing('rival');
  const hull = stage.art('boat');
  if (ren === null) return;
  const { sprite } = ren;
  scene.cameras.main.stopFollow();
  await stage.walk(ren, boat.path, boat.speed);
  settle(sprite, boat.seated);
  sprite.setDepth(Math.max(sprite.y, ...hull.map(({ depth }) => depth)) + 1);
  await stage.wait(boat.jokeMs);
  stage.turn('right');
  sprite.setFrame(SHEET_COLUMN.left);
  await stage.say({ id: boat.joke });
  await stage.say({ id: boat.laughs });
  const afloat = [sprite, ...hull];
  await over(scene, {
    targets: afloat,
    x: `+=${boat.px}`,
    duration: boat.ms,
    ease: 'Sine.easeIn',
    onUpdate: () => {
      for (const one of afloat) one.setX(Math.round(one.x));
    },
  });
  sprite.setVisible(false);
  await lookAt(stage, last.npc);
  await stage.say({ id: last.page });
  await stage.say({ id: last.name });
  await stage.wait(last.silenceMs);
  await stage.say({ id: last.shuts });
};
