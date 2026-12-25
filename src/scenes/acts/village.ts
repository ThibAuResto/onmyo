/** The village of Asanagi (docs/year-3.md). */
import type { Act } from './stage';

/** « Those letters? »: Ren goes red, then Toki says why none came back. */
export const tokiAnswers: Act = async (stage) => {
  await stage.say({ id: 'y3RenRed' });
  await stage.say({ id: 'y3TokiWhy' });
};
