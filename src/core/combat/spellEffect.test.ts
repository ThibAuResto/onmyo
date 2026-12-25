import { describe, expect, it } from 'vitest';
import { SPELL_EFFECT } from '../../../data/combat/spellEffects';
import { spellFrame, type SpellLook } from './spellEffect';

const CASTER = { x: 100, y: 150 };
const TARGET = { x: 380, y: 90 };
const at = (look: SpellLook, ms: number) => spellFrame(look, ms, CASTER, TARGET);
const TAME: SpellLook = { method: 'tame', landed: true, held: true };
const SHIELD: SpellLook = { method: 'shield', landed: true, held: true };
const BIND: SpellLook = { method: 'bind', landed: true, held: true };

describe('spellFrame (#182)', () => {
  it('ends, faded to nothing', () => {
    for (const look of [TAME, BIND, SHIELD]) {
      const last = at(look, SPELL_EFFECT.durationMs - 1);
      const dabs = [...(last?.behind ?? []), ...(last?.front ?? [])];
      expect(Math.max(...dabs.map((d) => d.alpha))).toBeLessThan(0.05);
      expect(at(look, SPELL_EFFECT.durationMs)).toBeNull();
    }
  });

  it('traces the star little by little when taming', () => {
    const early = at(TAME, 100)?.behind.length ?? 0;
    const late = at(TAME, 500)?.behind.length ?? 0;
    expect(early).toBeGreaterThan(0);
    expect(late).toBeGreaterThan(early * 2);
  });

  it('shows more once the gesture lands, for both spells', () => {
    for (const [look, ms] of [
      [TAME, 600],
      [BIND, 150],
      [SHIELD, 700],
    ] as const) {
      const count = (landed: boolean): number => {
        const frame = at({ ...look, landed }, ms);
        return (frame?.behind.length ?? 0) + (frame?.front.length ?? 0);
      };
      expect(count(true)).toBeGreaterThan(count(false));
    }
  });

  it('closes the seal only on a creature the binding holds', () => {
    expect(at(BIND, 150)?.behind).toEqual([]);
    expect(at(BIND, 400)?.behind.length).toBeGreaterThan(0);
    expect(at({ ...BIND, held: false }, 400)?.behind).toEqual([]);
    expect(at({ ...BIND, held: false }, 400)?.front.length).toBeGreaterThan(0);
  });

  it('stays on whole pixels', () => {
    for (const look of [TAME, BIND, { ...BIND, held: false }]) {
      for (let ms = 0; ms < SPELL_EFFECT.durationMs; ms += 90) {
        const frame = at(look, ms);
        for (const { x, y, w, h } of [...(frame?.behind ?? []), ...(frame?.front ?? [])]) {
          expect([x, y, w, h].every(Number.isInteger)).toBe(true);
        }
      }
    }
  });
});
