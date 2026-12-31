/** The house across the water, and where the two ways part (docs/year-6.md, step 11). */
import { leaningOf } from '../../../data/duels';
import { FAR_ROOM } from '../../../data/farRoom';
import { TILE } from '../../core/scale';
import { SHEET_COLUMN } from '../sheets';
import type { Act } from './stage';

export const farWindow: Act = async (stage) => {
  const { main } = stage.scene.cameras;
  const { waitMs, panMs, window: at, sees, who } = FAR_ROOM;
  main.stopFollow();
  main.pan(at.x * TILE, at.y * TILE, panMs, 'Sine.easeInOut');
  await stage.wait(panMs + waitMs);
  await stage.say({ id: sees });
  await stage.wait(waitMs);
  await stage.say({ id: who });
  stage.watchPlayer();
};

export const waysPart: Act = async (stage) => {
  const { waitMs, strokes, bowl, speed, puts, keeps, understood } = FAR_ROOM;
  await stage.wait(waitMs);
  await stage.say({ id: strokes });
  await stage.wait(waitMs);
  const ren = stage.takeCompanion();
  if (ren !== null) {
    const { sprite, npc } = ren;
    await stage.walk({ sprite, sheet: npc.sheet }, bowl, speed);
    sprite.setFrame(SHEET_COLUMN.left);
  }
  await stage.say({ id: puts });
  await stage.wait(waitMs);
  ren?.sprite.setFrame(SHEET_COLUMN.down);
  await stage.say({ id: keeps[leaningOf(stage.progress.morale.value)] });
  await stage.wait(waitMs);
  await stage.say({ id: understood });
};
