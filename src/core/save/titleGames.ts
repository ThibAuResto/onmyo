import type { Slot, SlotView } from './Saves';

/** What the title offers, from the 3 slots (#271). */
export interface TitleGames {
  /** The game « Continue » takes up: the one played last, else the latest saved; null without any. */
  readonly resume: SlotView | null;
  /** Where a new game goes: the current slot if empty, else the first empty one; null when all are taken. */
  readonly free: Slot | null;
}

export function titleGames(views: readonly SlotView[], current: Slot): TitleGames {
  const games = views.filter((view) => view.save !== null);
  const latest = [...games].sort((a, b) => savedAt(b) - savedAt(a))[0];
  const empty = views.filter((view) => view.save === null && view.fault === null);
  const here = (view: SlotView): boolean => view.slot === current;
  return {
    resume: games.find(here) ?? latest ?? null,
    free: (empty.find(here) ?? empty[0])?.slot ?? null,
  };
}

const savedAt = ({ save }: SlotView): number => Date.parse(save?.savedAt ?? '') || 0;
