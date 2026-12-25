import { SHEET_COLUMN } from '../sheets';
import type { Act } from './stage';

/** Ten steps into the mist, and out where one went in; the shiki has not moved (docs/year-3.md, step 2). */
export const mistTurns: Act = async (stage) => {
  await stage.mist(1, 1500);
  await stage.wait(1300);
  // Whoever went in south comes out north, without a turn.
  stage.turn('up', 'up');
  await stage.mist(0, 1700);
  await stage.say({ id: 'y3StepOut' });
  for (const side of ['left', 'right', 'down'] as const) {
    stage.turnShiki(side);
    await stage.wait(520);
  }
  await stage.say({ id: 'y3ShikiTurns' });
};

/** Sensei Hoshi leaves his line for a moment, a seal in his hand. */
export const sealGiven: Act = async (stage) => {
  const hoshi = stage.standing('sensei');
  if (hoshi !== null) {
    const { x, y } = hoshi.tile;
    await stage.walk(hoshi, [{ x: x + 1, y }], 5);
    hoshi.sprite.setFrame(SHEET_COLUMN.right);
  }
  await stage.say({ id: 'y3HoshiSeal' });
  if (hoshi === null) return;
  await stage.walk(hoshi, [hoshi.tile], 3);
  hoshi.sprite.setFrame(SHEET_COLUMN.down);
};
