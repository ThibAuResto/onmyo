import { CEREMONY } from '../../../data/ceremony';
import { TYPE_CHART } from '../../../data/combat/types';
import { HOUSE_TYPES } from '../../../data/houses';
import { GREETING } from '../../../data/snow';
import { rivalHouse } from '../../core/ceremony/ceremony';
import { SCENERY } from '../../story/files';
import { SHEET_COLUMN } from '../sheets';
import type { Act } from './stage';

/**
 * The rival walks up to his guardian and asks what he kept since the hearth
 * (docs/rival.md): no answer, but a long look, and three rounds in the snow.
 */
export const guardian: Act = async (stage) => {
  const { house } = stage.progress;
  if (house === null) return;
  const name = CEREMONY.guardians[rivalHouse(house, HOUSE_TYPES, TYPE_CHART)].npc;
  const asked = stage.standing(name);
  // He leaves the player's side, then comes back behind the shiki.
  const companion = asked === null ? null : stage.takeCompanion();
  if (asked === null || companion === null) return;
  const { speed, silenceMs, lookMs, melts, meltMs, says } = GREETING;
  const { x, y } = asked.tile;
  const ren = { sprite: companion.sprite, sheet: companion.npc.sheet };
  const back = companion.follower.tile;
  stage.turn('up');
  // Round the player and the shiki, then along the row before them: nothing stands on it.
  const aside = back.x + (x < back.x ? -1 : 1);
  const way = [
    { x: aside, y: back.y },
    { x: aside, y: y + 2 },
    { x, y: y + 2 },
  ];
  await stage.walk(ren, way, speed);
  ren.sprite.setFrame(SHEET_COLUMN.up);
  await stage.say({ id: says.asks });
  await stage.wait(silenceMs);
  asked.sprite.setFrame(SHEET_COLUMN.down);
  await stage.wait(lookMs);
  await stage.say({ id: says.looks });
  for (const melt of melts) {
    const round = stage.scene.add
      .image(asked.sprite.x + melt.x, asked.sprite.y + melt.y, SCENERY, 'snowMelt')
      .setDepth(-0.5)
      .setAlpha(0);
    stage.light(round);
    stage.scene.tweens.add({ targets: round, alpha: 1, duration: meltMs });
    await stage.wait(meltMs);
  }
  await stage.say({ id: says.breath });
  await stage.walk(ren, [...way.slice(0, -1).reverse(), back], speed);
  stage.giveBack(companion);
};
