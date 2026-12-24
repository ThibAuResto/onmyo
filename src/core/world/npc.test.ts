import { describe, expect, it } from 'vitest';
import { npcAt, opposite, parseNpcs as parse, tileInFront } from './zone';

/** The only sheets and dialogues these maps may name. */
const catalog = {
  isSheet: (value: string): value is 'sensei' => value === 'sensei',
  isDialogue: (value: string): value is 'sensei' => value === 'sensei',
};
const parseNpcs = (objects: readonly unknown[], tileSize: number) =>
  parse(objects, tileSize, catalog);

/** An NPC point as Tiled exports it, on tile (tx, ty). */
function tiledNpc(
  tx: number,
  ty: number,
  name: string,
  properties: Record<string, string> = { sheet: 'sensei', dialogue: 'sensei' },
): unknown {
  return {
    id: 1,
    name,
    point: true,
    x: tx * 16 + 8,
    y: ty * 16 + 8,
    properties: Object.entries(properties).map(([n, value]) => ({
      name: n,
      type: 'string',
      value,
    })),
  };
}

describe('parseNpcs', () => {
  it('reads where an NPC stands, its look and what it says', () => {
    const [npc] = parseNpcs(
      [tiledNpc(5, 7, 'sensei', { sheet: 'sensei', dialogue: 'sensei', facing: 'left' })],
      16,
    );
    expect(npc).toEqual({
      name: 'sensei',
      tile: { x: 5, y: 7 },
      facing: 'left',
      sheet: 'sensei',
      dialogue: 'sensei',
    });
  });

  it('faces down by default', () => {
    expect(parseNpcs([tiledNpc(1, 1, 'a')], 16)[0]?.facing).toBe('down');
  });

  it('rejects an NPC without a name, a sheet or a dialogue', () => {
    expect(() => parseNpcs([tiledNpc(1, 1, '')], 16)).toThrow(/no name/);
    expect(() => parseNpcs([tiledNpc(1, 1, 'a', { sheet: 'sensei' })], 16)).toThrow(/dialogue/);
    expect(() => parseNpcs([tiledNpc(1, 1, 'a', { dialogue: 'x' })], 16)).toThrow(/sheet/);
  });

  it('rejects a sheet or a dialogue the game does not have', () => {
    expect(() =>
      parseNpcs([tiledNpc(1, 1, 'a', { sheet: 'ghost', dialogue: 'sensei' })], 16),
    ).toThrow(/unknown sheet "ghost"/);
    expect(() =>
      parseNpcs([tiledNpc(1, 1, 'a', { sheet: 'sensei', dialogue: 'nothing' })], 16),
    ).toThrow(/unknown dialogue "nothing"/);
  });

  it('rejects two NPCs with one name, or a facing that is not a direction', () => {
    expect(() => parseNpcs([tiledNpc(1, 1, 'a'), tiledNpc(2, 2, 'a')], 16)).toThrow(/Two/);
    expect(() =>
      parseNpcs(
        [tiledNpc(1, 1, 'a', { sheet: 'sensei', dialogue: 'sensei', facing: 'north' })],
        16,
      ),
    ).toThrow(/facing/);
  });
});

describe('talking to an NPC', () => {
  const npcs = parseNpcs([tiledNpc(5, 7, 'sensei')], 16);

  it('finds the NPC on the tile in front of the player', () => {
    expect(npcAt(npcs, tileInFront({ x: 5, y: 8 }, 'up'))?.name).toBe('sensei');
    expect(npcAt(npcs, tileInFront({ x: 5, y: 8 }, 'left'))).toBeNull();
  });

  it('turns the NPC to face the player', () => {
    expect(opposite('up')).toBe('down');
    expect(opposite('left')).toBe('right');
  });
});
