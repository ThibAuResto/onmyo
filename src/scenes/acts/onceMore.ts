/** One duel a year, like the first time (docs/year-6.md, step 9). */
import { DARK_TINT } from '../../../data/combat/darkness';
import { SPECIES } from '../../../data/combat/creatures';
import { DUELS, duelists, fieldOf, leaningOf } from '../../../data/duels';
import { ONCE_MORE } from '../../../data/onceMore';
import { TILE } from '../../core/scale';
import { SHEET_COLUMN } from '../sheets';
import { layPaper } from './silent';
import type { Act } from './stage';

export const duelsOnceMore: Act = async (stage) => {
  const { scene, progress } = stage;
  const { duel, waits, waitMs, panMs, line, sees, asks, stops, thanks } = ONCE_MORE;
  const ren = stage.standing('duelRen');
  const { house } = progress;
  if (ren === null || house === null) return;
  const leaning = leaningOf(progress.morale.value);
  const [player] = stage.everyone();
  if (player === undefined) return;
  // From the courtyard, one comes along the road, or up to him.
  const across = Math.abs(ren.sprite.x - player.x) > Math.abs(ren.sprite.y - player.y);
  const facing = !across
    ? ren.sprite.y < player.y
      ? 'up'
      : 'down'
    : ren.sprite.x > player.x
      ? 'right'
      : 'left';
  stage.turn(facing, facing);
  const { main } = scene.cameras;
  main.stopFollow();
  main.pan(ren.sprite.x, ren.sprite.y + TILE, panMs, 'Sine.easeInOut');
  await stage.wait(panMs);
  await stage.say({ id: waits });
  const { challenge, accept, declined, won, lost } = DUELS[duel];
  if ((await stage.say({ id: challenge })) !== accept) {
    await stage.say({ id: declined });
    stage.watchPlayer();
    stage.notYet();
    return;
  }
  const beaten = await stage.duel(duel);

  // All he brought is out, behind his shiki: what each of them is, one can see.
  const field = fieldOf(duel, house, leaning);
  duelists(DUELS[duel], field, leaning).forEach((mate, i) => {
    const at = line[i - 1];
    const species = field[i];
    if (at === undefined || species === undefined) return;
    const { sprite } = stage.addActor(SPECIES[species].sheet, {
      x: ren.tile.x + at.x,
      y: ren.tile.y + at.y,
    });
    sprite.setFrame(SHEET_COLUMN.down);
    if (mate.dark === true) sprite.setTint(DARK_TINT);
    if (mate.bound !== true) return;
    stage.breathes(sprite, false);
    layPaper(stage, sprite).setPosition(sprite.x, sprite.y - 2);
  });
  await stage.wait(waitMs);
  await stage.say({ id: beaten ? won : lost });
  await stage.say({ id: sees[leaning] });
  await stage.say({ id: asks[leaning] });
  await stage.wait(waitMs);
  await stage.say({ id: stops });
  await stage.wait(waitMs);
  await stage.say({ id: thanks });
  await stage.wait(waitMs);
};
