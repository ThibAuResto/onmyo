/** Ren bars the door, for the other ending (docs/year-7.md, step 10). */
import { SPECIES } from '../../../data/combat/creatures';
import { DUELS, fieldOf, leaningOf } from '../../../data/duels';
import { LAST_DUEL } from '../../../data/lastDuel';
import { SHEET_COLUMN } from '../sheets';
import { settle } from './barred';
import type { Act } from './stage';

export const lastDuel: Act = async (stage) => {
  const { progress } = stage;
  const { duel, waitMs, bars, shiki, aside, speed, steps, seated } = LAST_DUEL;
  const ren = stage.standing(DUELS[duel].npc);
  const { house } = progress;
  if (ren === null || house === null) return;
  const leaning = leaningOf(progress.morale.value);
  stage.turn('up', 'up');
  await stage.wait(waitMs);
  ren.sprite.setFrame(SHEET_COLUMN.down);
  await stage.say({ id: bars[leaning] });
  await stage.wait(waitMs);
  const { challenge, accept, declined, won, lost } = DUELS[duel];
  if ((await stage.say({ id: challenge })) !== accept) {
    await stage.say({ id: declined });
    stage.notYet();
    return;
  }
  if (!(await stage.duel(duel))) {
    const { y } = ren.sprite;
    settle(ren.sprite, seated);
    await stage.say({ id: lost });
    await stage.wait(waitMs);
    ren.sprite.setCrop().setY(y);
    stage.notYet();
    return;
  }
  // He does not put it away at once.
  const last = fieldOf(duel, house, leaning).at(-1);
  const beside =
    last === undefined
      ? null
      : stage.addActor(SPECIES[last].sheet, { x: ren.tile.x + shiki.x, y: ren.tile.y + shiki.y });
  beside?.sprite.setFrame(SHEET_COLUMN.down);
  await stage.wait(waitMs);
  await stage.say({ id: won });
  await stage.wait(waitMs);
  if (beside !== null) await stage.gone(beside.sprite);
  await stage.walk(ren, aside, speed);
  ren.sprite.setFrame(SHEET_COLUMN.left);
  await stage.say({ id: steps[leaning] });
  await stage.wait(waitMs / 2);
  await stage.say({ id: DUELS[duel].done });
};
