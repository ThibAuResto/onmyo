import { leaningOf } from '../../../data/duels';
import { REFUSAL } from '../../../data/refusal';
import { SHEET_COLUMN } from '../sheets';
import type { Act } from './stage';

/** Ren reads it twice, then says what he keeps of it. */
export const renReads: Act = async (stage) => {
  const ren = stage.standing('rival')?.sprite;
  const { silenceMs, reads, keeps, leaves } = REFUSAL;
  await stage.wait(silenceMs);
  await stage.say({ id: reads });
  await stage.wait(silenceMs);
  ren?.setFrame(SHEET_COLUMN.down);
  await stage.say({ id: keeps[leaningOf(stage.progress.morale.value)] });
  await stage.wait(silenceMs);
  await stage.say({ id: leaves });
};
