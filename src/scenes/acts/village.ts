/** The village of Asanagi (docs/year-3.md). */
import type { Act } from './stage';

/** « Those letters? »: Ren goes red, then Toki says why none came back. */
export const tokiAnswers: Act = async (stage) => {
  await stage.say({ id: 'y3RenRed' });
  await stage.say({ id: 'y3TokiWhy' });
};

/** Would he come back and keep the fire? A small sign, and nobody makes anything of it (docs/rival.md). */
export const renWillGuard: Act = async (stage) => {
  await stage.say({ id: 'y3RenGuardian' });
  await stage.wait(700);
  await stage.say({ id: 'y3TokiWood' });
};

/** The third year, he trusts: he keeps the fire, and the player goes (docs/year-3.md, step 7). */
export const renTakesFire: Act = async (stage) => {
  await stage.say({ id: 'y3RenStays' });
  stage.dimLanterns(1);
  await stage.wait(900);
  await stage.say({ id: 'y3TokiGives' });
};
