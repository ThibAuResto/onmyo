import { describe, expect, it } from 'vitest';
import { chooseOpening, type OpeningInput } from './opening';

const npc = { name: 'sensei' };
const wild = { name: 'kappa' };

const base: OpeningInput<typeof npc, typeof wild> = {
  hold: 'free',
  moving: false,
  confirm: false,
  menu: false,
  npc: null,
  wild: null,
};

describe('chooseOpening', () => {
  it('opens nothing without a press', () => {
    expect(chooseOpening({ ...base, npc, wild })).toBeNull();
  });

  it('talks to the NPC in front on confirm', () => {
    expect(chooseOpening({ ...base, confirm: true, npc })).toEqual({ kind: 'talk', npc });
  });

  it('fights the wild creature in front on confirm', () => {
    expect(chooseOpening({ ...base, confirm: true, wild })).toEqual({ kind: 'fight', wild });
  });

  it('talks rather than fights when both stand in front', () => {
    expect(chooseOpening({ ...base, confirm: true, npc, wild })).toEqual({ kind: 'talk', npc });
  });

  it('looks at a spot on confirm, once nobody stands in front', () => {
    const spot = { name: 'door' };
    const at: OpeningInput<typeof npc, typeof wild, typeof spot> = { ...base, spot };
    expect(chooseOpening(at)).toBeNull();
    expect(chooseOpening({ ...at, confirm: true })).toEqual({ kind: 'look', spot });
    expect(chooseOpening({ ...at, confirm: true, wild })).toEqual({ kind: 'fight', wild });
    expect(chooseOpening({ ...at, confirm: true, npc })).toEqual({ kind: 'talk', npc });
  });

  it('opens the menu on its own press', () => {
    expect(chooseOpening({ ...base, menu: true })).toEqual({ kind: 'menu' });
  });

  it('opens one window when confirm and menu come in the same frame', () => {
    expect(chooseOpening({ ...base, confirm: true, menu: true, npc })).toEqual({
      kind: 'talk',
      npc,
    });
    expect(chooseOpening({ ...base, confirm: true, menu: true, wild })).toEqual({
      kind: 'fight',
      wild,
    });
    // Nobody in front: confirm opens nothing, so the menu does.
    expect(chooseOpening({ ...base, confirm: true, menu: true })).toEqual({ kind: 'menu' });
  });

  it.each(['leaving', 'talking', 'fighting', 'menu', 'ceremony'] as const)(
    'opens nothing while %s',
    (hold) => {
      expect(chooseOpening({ ...base, hold, confirm: true, menu: true, npc })).toBeNull();
    },
  );

  it('opens nothing mid-step', () => {
    expect(chooseOpening({ ...base, moving: true, confirm: true, menu: true, npc })).toBeNull();
  });
});
