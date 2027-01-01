import { describe, expect, it } from 'vitest';
import { fighterArt, sheetSize, type SheetKey } from '../../../data/characters';
import { SPECIES } from '../../../data/combat/creatures';
import { SMALL_FACE, TEAM_FACES } from '../../../data/ui/teamFaces';

describe('the creatures of the team in battle (#606)', () => {
  it.each(Object.values(SPECIES).map(({ name, sheet }) => [name, sheet] as [string, SheetKey]))(
    '%s: a large one says where its head is, in its frame',
    (_, sheet) => {
      const size = sheetSize(sheet);
      const at = TEAM_FACES[sheet];
      expect(at !== undefined).toBe(size > 32);
      const { x, y, shrunk } = at ?? SMALL_FACE;
      const frame = shrunk === undefined ? size : fighterArt(sheet).size;
      expect(shrunk !== undefined).toBe(size > 64);
      for (const place of [x, y]) {
        expect(place).toBeGreaterThan(0);
        expect(place).toBeLessThan(frame);
      }
    },
  );
});
