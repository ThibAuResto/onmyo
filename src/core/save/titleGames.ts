import type { SaveData } from './saveFormat';
import type { Slot, SlotView } from './Saves';

/** What the title offers, from the 3 slots (#271). */
export interface TitleGames<Save extends SaveData = SaveData> {
  /** The game « Continue » takes up: the one played last, else the latest saved; null without any. */
  readonly resume: SlotView<Save> | null;
  /** Where a new game goes: the current slot if empty, else the first empty one; null when all are taken. */
  readonly free: Slot | null;
}

export function titleGames<Save extends SaveData>(
  views: readonly SlotView<Save>[],
  current: Slot,
): TitleGames<Save> {
  const games = views.filter((view) => view.save !== null);
  const latest = [...games].sort((a, b) => savedAt(b) - savedAt(a))[0];
  const empty = views.filter((view) => view.save === null && view.fault === null);
  const here = (view: SlotView<Save>): boolean => view.slot === current;
  return {
    resume: games.find(here) ?? latest ?? null,
    free: (empty.find(here) ?? empty[0])?.slot ?? null,
  };
}

const savedAt = ({ save }: SlotView<SaveData>): number => Date.parse(save?.savedAt ?? '') || 0;
