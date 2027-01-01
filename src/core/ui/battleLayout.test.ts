import { describe, expect, it } from 'vitest';
import { BATTLE_ARENA, BATTLE_BAND, battleBandStyle, READABILITY } from '../../../data/ui/washi';
import { BASE, HUGE_UI, screenLayout, UI_REFERENCE, type Size } from '../scale';
import {
  battleLayout,
  slideBand,
  type BattleLayout,
  type FamilyCell,
  type TextArea,
} from './battleLayout';
import type { UiRect } from './dialogueBand';

/** Every spell known, and someone to order about. */
const FAMILIES: readonly FamilyCell[] = [2, 3, 2].map((holds) => ({ name: 38, holds }));

/** A creature's sprite: 32 world pixels drawn ×3, in interface pixels. */
const creatureSize = (ui: Size): number => (96 * ui.width) / BASE.width;

/** The value, or a failed test if there is none. */
function defined<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) throw new Error('Expected a value');
  return value;
}
const layoutAt = (ui: Size, trust = true): BattleLayout =>
  battleLayout(ui, { trust, creatureSize: creatureSize(ui), attacks: 2, families: FAMILIES });

/** Every interface the game can get, from world zoom ×2 to ×12. */
const INTERFACES: Size[] = [
  ...new Map(
    Array.from({ length: 11 }, (_, i) => {
      const { ui } = screenLayout(BASE.width * (i + 2), BASE.height * (i + 2), BASE, UI_REFERENCE);
      return [`${ui.width}×${ui.height}`, ui] as const;
    }),
  ).values(),
];

const bottom = (r: UiRect): number => r.y + r.height;
const right = (r: UiRect): number => r.x + r.width;
const inside = (r: UiRect, room: UiRect): boolean =>
  r.x >= room.x && r.y >= room.y && right(r) <= right(room) && bottom(r) <= bottom(room);
const overlap = (a: UiRect, b: UiRect): boolean =>
  a.x < right(b) && b.x < right(a) && a.y < bottom(b) && b.y < bottom(a);
const sprite = (x: number, feet: number, size: number): UiRect => ({
  x: x - size / 2,
  y: feet - size,
  width: size,
  height: size,
});

describe('battleLayout', () => {
  it('lays the band 20 px from the sides and 12 px from the bottom, 108 px high', () => {
    const { band, column } = layoutAt({ width: 640, height: 360 });
    expect(band).toEqual({ x: 20, y: 240, width: 600, height: 108 });
    expect(column).toEqual({ x: 20, y: 240, width: 28, height: 108 });
  });

  it('meets the readability rules', () => {
    const sizes = [
      BATTLE_BAND.text.size,
      BATTLE_BAND.attack.size,
      BATTLE_BAND.badge.kanjiSize,
      BATTLE_BAND.badge.nameSize,
      BATTLE_BAND.gestureTag.size,
      BATTLE_BAND.spells.size,
    ];
    for (const size of sizes) expect(size).toBeGreaterThanOrEqual(READABILITY.minSize);
    const { lineHeight, size } = BATTLE_BAND.text;
    expect(lineHeight / size).toBeGreaterThanOrEqual(READABILITY.minLineHeight);
  });

  for (const ui of INTERFACES) {
    describe(`on a ${ui.width}×${ui.height} interface`, () => {
      const layout = layoutAt(ui);
      const { band, attacks, mates, answers, prompt, menuLine } = layout;
      const families = layout.families.map(({ rect }) => rect);
      const divider = defined(layout.divider);
      const pages = layout.pages.map((cells) => cells.map(({ rect }) => rect));
      const low = battleLayout(ui, {
        trust: true,
        creatureSize: creatureSize(ui),
        attacks: 2,
        families: FAMILIES,
        bandHeight: BATTLE_BAND.menuHeight,
      }).band;
      const screen = { x: 0, y: 0, ...ui };
      const lines = (area: TextArea): UiRect => ({
        x: area.x,
        y: area.y,
        width: area.width,
        height: area.maxLines * area.lineHeight,
      });

      it('keeps the menu in its band, the team and the answers in the taller one', () => {
        for (const r of [lines(menuLine), ...attacks, ...families, divider, ...pages.flat()])
          expect(inside(r, low)).toBe(true);
        for (const r of [lines(prompt), ...mates, ...answers]) {
          expect(inside(r, band)).toBe(true);
          if (r.y !== prompt.y) expect(r.y).toBeGreaterThanOrEqual(bottom(lines(prompt)));
        }
        expect(inside(band, screen)).toBe(true);
      });

      it('keeps a message and a gesture in the shorter band', () => {
        const short = battleLayout(ui, {
          trust: true,
          creatureSize: creatureSize(ui),
          attacks: 2,
          families: FAMILIES,
          bandHeight: BATTLE_BAND.messageHeight,
        });
        expect(bottom(short.band)).toBe(bottom(band));
        expect(short.band.height).toBe(BATTLE_BAND.messageHeight);
        for (const area of [short.message, short.gesture.text]) {
          expect(inside(lines(area), short.band)).toBe(true);
        }
        expect(inside(short.gesture.bar, short.band)).toBe(true);
        // Only the band moves: the cards and the creatures stay where the menu put them.
        expect(short.playerCard).toEqual(layout.playerCard);
        expect(short.wild).toEqual(layout.wild);
        expect(short.player).toEqual(layout.player);
      });

      it('puts the attacks or what a family holds, then the families, under the line (#604)', () => {
        expect(attacks).toHaveLength(2);
        expect(families).toHaveLength(FAMILIES.length);
        expect(pages.map(({ length }) => length)).toEqual(FAMILIES.map(({ holds }) => holds));
        for (const r of [...attacks, ...families, ...pages.flat()])
          expect(r.y).toBeGreaterThanOrEqual(bottom(lines(menuLine)));
        for (const first of [attacks, ...pages]) {
          const shown = [...first, divider, ...families];
          shown.forEach((a, i) =>
            shown.slice(i + 1).forEach((b) => expect(overlap(a, b)).toBe(false)),
          );
          for (const r of first) expect(right(r)).toBeLessThan(divider.x);
          expect(defined(first[0]).x).toBe(menuLine.x);
        }
        for (const r of families) expect(r.x).toBeGreaterThan(divider.x);
        expect(right(defined(families.at(-1)))).toBe(menuLine.x + menuLine.width);
        for (const cells of [mates, answers])
          cells.forEach((a, i) =>
            cells.slice(i + 1).forEach((b) => expect(overlap(a, b)).toBe(false)),
          );
      });

      it('keeps each drawing and each name in its cell, apart (#604)', () => {
        for (const { rect, tile, text } of [...layout.families, ...layout.pages.flat()]) {
          expect(inside(tile, rect)).toBe(true);
          expect(inside(text, rect)).toBe(true);
          expect(overlap(tile, text)).toBe(false);
        }
      });

      it('leaves no empty place, with a single attack or no family (#602)', () => {
        const withOnly = (attacks: number, families: readonly FamilyCell[]) =>
          battleLayout(ui, { trust: false, creatureSize: creatureSize(ui), attacks, families });
        const one = withOnly(1, FAMILIES);
        expect(one.attacks).toHaveLength(1);
        expect(defined(one.attacks[0]).width).toBeGreaterThan(defined(attacks[0]).width * 2);
        const duel = withOnly(1, []);
        expect(duel.families).toEqual([]);
        expect(duel.divider).toBeNull();
        expect(duel.attacks).toEqual([{ ...defined(one.attacks[0]), width: menuLine.width }]);
      });

      it('keeps the gesture under its line', () => {
        expect(layout.gesture.bar.y).toBeGreaterThanOrEqual(bottom(lines(layout.gesture.text)));
      });

      it('keeps the cards on screen, apart, and off the band', () => {
        const cards = [layout.wildCard.rect, layout.playerCard.rect];
        for (const card of cards) {
          expect(inside(card, screen)).toBe(true);
          expect(overlap(card, band)).toBe(false);
        }
        expect(overlap(layout.wildCard.rect, layout.playerCard.rect)).toBe(false);
      });

      it('leaves both creatures uncovered, but for the shiki’s back in the band', () => {
        const size = creatureSize(ui);
        const wild = sprite(layout.wild.x, layout.wild.feet, size);
        const player = sprite(layout.player.x, layout.player.feet, size);
        const cards = [layout.wildCard.rect, layout.playerCard.rect];
        expect(wild.y).toBeGreaterThanOrEqual(0);
        for (const card of cards) {
          expect(overlap(wild, card)).toBe(false);
          expect(overlap(player, card)).toBe(false);
        }
        expect(overlap(wild, band)).toBe(false);
        // The parry lunge stays in view: off both cards and the band.
        const lunge = sprite(layout.lunge.x, layout.lunge.feet, size);
        for (const card of cards) expect(overlap(lunge, card)).toBe(false);
        expect(overlap(lunge, band)).toBe(false);
        expect(lunge.x).toBeLessThan(wild.x);
        expect(bottom(player) - band.y).toBeLessThanOrEqual(size * BATTLE_ARENA.shikiInBandMax);
      });
    });
  }

  it.each([UI_REFERENCE, { width: 480, height: 270 }, HUGE_UI])(
    'makes each family and each spell a cell a finger finds, on $width×$height (#539)',
    (ui) => {
      const { families, pages } = layoutAt(ui);
      for (const { rect } of [...families, ...pages.flat()]) {
        expect(rect.height).toBeGreaterThanOrEqual(20);
        expect(rect.width).toBeGreaterThanOrEqual(40);
      }
    },
  );

  describe('slideBand', () => {
    const { height, messageHeight, slideMs } = BATTLE_BAND;

    it('goes the whole way from message to menu height in slideMs', () => {
      expect(slideBand(BATTLE_BAND, messageHeight, height, slideMs / 2)).toBe(
        (messageHeight + height) / 2,
      );
      expect(slideBand(BATTLE_BAND, messageHeight, height, slideMs)).toBe(height);
    });

    it('shrinks back the same way, and never overshoots', () => {
      expect(slideBand(BATTLE_BAND, height, messageHeight, slideMs / 2)).toBe(
        (messageHeight + height) / 2,
      );
      expect(slideBand(BATTLE_BAND, height, messageHeight, 10 * slideMs)).toBe(messageHeight);
      expect(slideBand(BATTLE_BAND, messageHeight, height, 10 * slideMs)).toBe(height);
    });

    it('stays put once there', () => {
      expect(slideBand(BATTLE_BAND, height, height, 16)).toBe(height);
    });
  });

  it('makes room for the trust row only when asked', () => {
    const ui = { width: 640, height: 360 };
    expect(layoutAt(ui, false).wildCard.trustRow).toBeNull();
    const withTrust = layoutAt(ui, true).wildCard;
    expect(withTrust.trustRow).not.toBeNull();
    expect(bottom(defined(withTrust.trustRow))).toBeLessThan(bottom(withTrust.rect));
    // The shiki does not move when trust appears.
    expect(layoutAt(ui, false).player).toEqual(layoutAt(ui, true).player);
  });

  describe('compact, at the largest text size (#137)', () => {
    const ui = HUGE_UI;
    const layout = layoutAt(ui);
    const { band, attacks, mates, answers, prompt, menuLine, wildCard, playerCard } = layout;
    const screen = { x: 0, y: 0, ...ui };
    const { messageHeight, promptGap } = battleBandStyle(ui);
    const short = battleLayout(ui, {
      trust: true,
      creatureSize: creatureSize(ui),
      attacks: 2,
      families: FAMILIES,
      bandHeight: messageHeight,
    });

    it('keeps the attacks, the families and their spells in the band, under the line', () => {
      expect(menuLine).toEqual(prompt);
      expect(inside(band, screen)).toBe(true);
      for (const r of [
        ...attacks,
        ...[...layout.families, ...layout.pages.flat()].map(({ rect }) => rect),
        ...mates,
        ...answers,
      ]) {
        expect(inside(r, band)).toBe(true);
        expect(r.y).toBeGreaterThanOrEqual(prompt.y + prompt.lineHeight + promptGap);
      }
    });

    it('puts the families one over the other, and so what each holds (#604)', () => {
      for (const cells of [layout.families, ...layout.pages]) {
        expect(new Set(cells.map(({ rect }) => rect.y)).size).toBe(cells.length);
        expect(new Set(cells.map(({ rect }) => rect.x)).size).toBe(1);
      }
    });

    it('keeps a message and a gesture in the shorter band', () => {
      for (const { x, y, width, maxLines, lineHeight } of [short.message, short.gesture.text]) {
        expect(inside({ x, y, width, height: maxLines * lineHeight }, short.band)).toBe(true);
      }
      expect(inside(short.gesture.bar, short.band)).toBe(true);
    });

    it('keeps the cards apart, and both creatures under them, seen as a hit lands', () => {
      expect(overlap(wildCard.rect, playerCard.rect)).toBe(false);
      const size = creatureSize(ui);
      for (const card of [wildCard.rect, playerCard.rect]) {
        expect(inside(card, screen)).toBe(true);
        expect(overlap(card, band)).toBe(false);
        for (const at of [short.wild, short.player, short.lunge]) {
          expect(overlap(sprite(at.x, at.feet, size), card)).toBe(false);
          // At least two thirds of each creature shows over a message or a gesture.
          expect(short.band.y - (at.feet - size)).toBeGreaterThanOrEqual((size * 2) / 3);
        }
      }
      expect(short.lunge.x - short.player.x).toBeGreaterThanOrEqual(size);
    });
  });
});
