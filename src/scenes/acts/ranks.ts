/** Those who stand on the road to the valley (docs/year-6.md, step 2). */
import { FIRST_RANK } from '../../../data/ranks';
import { TILE } from '../../core/scale';
import type { Act } from './stage';

export const ranksSeen: Act = async (stage) => {
  const { look, panMs, waitMs, there, after } = FIRST_RANK;
  const { main } = stage.scene.cameras;
  stage.turn('right');
  main.stopFollow();
  main.pan((look.x + 0.5) * TILE, look.y * TILE, panMs, 'Sine.easeInOut');
  await stage.wait(panMs + waitMs);
  await stage.say({ id: there });
  await stage.wait(waitMs);
  for (const id of after) await stage.say({ id });
};
