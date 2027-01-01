import { describe, expect, it } from 'vitest';
import { ACTION_ICONS, ICON_INKS, ICON_SIZE } from '../../../data/ui/actionIcons';

describe('the drawings of the spells and the team (#604)', () => {
  it.each(Object.entries(ACTION_ICONS))('%s is square, in known inks', (_, rows) => {
    expect(rows).toHaveLength(ICON_SIZE);
    for (const row of rows) {
      expect(row).toHaveLength(ICON_SIZE);
      for (const letter of row) expect(['.', ...Object.keys(ICON_INKS)]).toContain(letter);
    }
  });
});
