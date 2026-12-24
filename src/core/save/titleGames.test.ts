import { describe, expect, it } from 'vitest';
import type { SaveData, SaveFault } from './saveFormat';
import type { Slot, SlotView } from './Saves';
import { titleGames } from './titleGames';

const game = (slot: Slot, day: number): SlotView => ({
  slot,
  save: { savedAt: `2026-12-${day}T10:00:00.000Z` } as SaveData,
  fault: null,
});
const empty = (slot: Slot): SlotView => ({ slot, save: null, fault: null });
const broken = (slot: Slot, fault: SaveFault = 'newer'): SlotView => ({ slot, save: null, fault });

describe('titleGames (#271)', () => {
  it('has nothing to continue on a first visit', () => {
    expect(titleGames([empty(1), empty(2), empty(3)], 1)).toEqual({ resume: null, free: 1 });
  });

  it('continues the game played last, even if another was saved later', () => {
    const { resume, free } = titleGames([game(1, 20), game(2, 10), empty(3)], 2);
    expect(resume?.slot).toBe(2);
    expect(free).toBe(3);
  });

  it('continues the latest one when the current slot is empty, which a new game takes', () => {
    const { resume, free } = titleGames([game(1, 10), game(2, 20), empty(3)], 3);
    expect(resume?.slot).toBe(2);
    expect(free).toBe(3);
  });

  it('has no free slot once all are taken, an unreadable one included', () => {
    expect(titleGames([game(1, 10), game(2, 20), broken(3)], 1).free).toBeNull();
  });
});
