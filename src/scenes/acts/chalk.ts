/** The truth, before the whole school (docs/year-5.md, step 7). */
import { CHALK } from '../../../data/chalk';
import { SHEET_COLUMN } from '../sheets';
import type { Act } from './stage';

export const directorOwns: Act = async (stage) => {
  const { silenceMs, steps, beforeRen, voices, ren, last } = CHALK;
  stage.turn('up');
  await stage.wait(silenceMs);
  const director = stage.standing('director');
  // One step down from the door, towards them.
  if (director !== null) {
    const { x, y } = director.tile;
    await stage.walk(director, [{ x, y: y + 1 }], steps);
  }
  for (const id of beforeRen) await stage.say({ id });
  for (const id of voices) await stage.say({ id });
  await stage.wait(silenceMs);
  const rival = stage.addActor('ren', ren.in);
  rival.sprite.setFrame(SHEET_COLUMN.up).setAlpha(0);
  stage.scene.tweens.add({ targets: rival.sprite, alpha: 1, duration: ren.waitMs / 2 });
  // The camera turns to the way in, clear of what is said.
  const { main } = stage.scene.cameras;
  main.removeBounds().stopFollow();
  main.pan(rival.sprite.x, rival.sprite.y + ren.watch, ren.waitMs, 'Sine.easeInOut');
  await stage.wait(ren.waitMs);
  stage.turn('down');
  await stage.say({ id: ren.says });
  rival.sprite.setFrame(SHEET_COLUMN.down);
  await stage.gone(rival.sprite);
  await stage.wait(silenceMs);
  await stage.say({ id: last });
};
