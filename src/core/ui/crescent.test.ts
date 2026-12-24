import { describe, expect, it } from 'vitest';
import { PANEL } from '../../../data/ui/washi';
import { crescent } from './crescent';

const { radius, ...cut } = PANEL.moon;

describe('the crescent moon (#268)', () => {
  const centre = { x: 50, y: 40 };
  const r = 20 * radius;
  const outline = crescent(centre, r, cut);
  const hidden = { x: centre.x + r * cut.cutX, y: centre.y + r * cut.cutY };

  it('stays inside its moon, so inside its square', () => {
    for (const { x, y } of outline) {
      expect(Math.hypot(x - centre.x, y - centre.y)).toBeLessThanOrEqual(r + 1e-6);
    }
    expect(radius).toBeLessThan(0.5);
  });

  it('leaves the cut empty, and joins both arcs at the tips', () => {
    for (const { x, y } of outline) {
      expect(Math.hypot(x - hidden.x, y - hidden.y)).toBeGreaterThanOrEqual(
        r * cut.cutRadius - 1e-6,
      );
    }
    outline.forEach((point, i) => {
      const next = outline[(i + 1) % outline.length] ?? point;
      expect(Math.hypot(next.x - point.x, next.y - point.y)).toBeLessThan(r / 4);
    });
  });
});
