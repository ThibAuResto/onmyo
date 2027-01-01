import { describe, expect, it } from 'vitest';
import { BATTLE_ARENA, BATTLE_BAND, battleBandStyle, READABILITY } from '../../../data/ui/washi';
import { BASE, HUGE_UI, screenLayout, UI_REFERENCE, type Size } from '../scale';
import {
  battleLayout,
  slideBand,
  type BattleLayout,
  type SideButton,
  type TextArea,
} from './battleLayout';
import type { UiRect } from './dialogueBand';

/** All the buttons of a menu, each name as wide as the widest in the game. */
const SIDE: readonly SideButton[] = (
  ['capture', 'capture', 'support', 'support', 'support', 'team'] as const
).map((family) => ({ family, name: 55 }));

/** A creature's sprite: 32 world pixels drawn ×3, in interface pixels. */
const creatureSize = (ui: Size): number => (96 * ui.width) / BASE.width;

/** The value, or a failed test if there is none. */
function defined<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) throw new Error('Expected a value');
  return value;
}
const layoutAt = (ui: Size, trust = true): BattleLayout =>
  battleLayout(ui, { trust, creatureSize: creatureSize(ui), attacks: 2, side: SIDE });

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
      const { band, attacks, side, mates, answers, prompt } = layout;
      const screen = { x: 0, y: 0, ...ui };
      const lines = (area: TextArea): UiRect => ({
        x: area.x,
        y: area.y,
        width: area.width,
        height: area.maxLines * area.lineHeight,
      });

      it('keeps the menu line, the attacks, the buttons and the team in the menu band', () => {
        expect(inside(lines(prompt), band)).toBe(true);
        for (const r of [...attacks, ...side.buttons, ...side.dividers, ...mates, ...answers]) {
          expect(inside(r, band)).toBe(true);
        }
        expect(inside(band, screen)).toBe(true);
      });

      it('keeps a message and a gesture in the shorter band', () => {
        const short = battleLayout(ui, {
          trust: true,
          creatureSize: creatureSize(ui),
          attacks: 2,
          side: SIDE,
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

      it('puts the menu under its line, the buttons under the attacks, all apart (#602)', () => {
        expect(attacks).toHaveLength(2);
        expect(side.buttons).toHaveLength(SIDE.length);
        for (const attack of attacks) {
          expect(attack.y).toBeGreaterThanOrEqual(bottom(lines(prompt)));
          for (const button of side.buttons) expect(button.y).toBeGreaterThan(bottom(attack));
        }
        for (const boxes of [[...attacks, ...side.buttons, ...side.dividers], mates, answers])
          boxes.forEach((a, i) =>
            boxes.slice(i + 1).forEach((b) => expect(overlap(a, b)).toBe(false)),
          );
        // Both lines end where the other does: no hole on either side.
        const ends = (row: readonly UiRect[]) => [row[0]?.x, right(defined(row.at(-1)))];
        expect(ends(side.buttons)[0]).toBe(ends(attacks)[0]);
        expect(Math.abs(Number(ends(side.buttons)[1]) - Number(ends(attacks)[1]))).toBeLessThan(2);
      });

      it('draws a line between two families, and only there (#602)', () => {
        expect(side.dividers).toHaveLength(2);
        const [first, second] = side.dividers;
        const { buttons } = side;
        expect(defined(first).x).toBeGreaterThan(right(defined(buttons[1])));
        expect(defined(first).x).toBeLessThan(defined(buttons[2]).x);
        expect(defined(second).x).toBeGreaterThan(right(defined(buttons[4])));
        expect(defined(second).x).toBeLessThan(defined(buttons[5]).x);
      });

      it('gives a single attack the whole width, and no empty place (#602)', () => {
        const one = battleLayout(ui, {
          trust: false,
          creatureSize: creatureSize(ui),
          attacks: 1,
          side: SIDE,
        });
        expect(one.attacks).toHaveLength(1);
        expect(defined(one.attacks[0]).width).toBe(prompt.width);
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
    'makes each spell a button a finger finds, on $width×$height (#539)',
    (ui) => {
      for (let count = 1; count <= SIDE.length; count++) {
        const { buttons } = battleLayout(ui, {
          trust: true,
          creatureSize: 0,
          attacks: 2,
          side: SIDE.slice(0, count),
        }).side;
        expect(buttons).toHaveLength(count);
        for (const { height, width } of buttons) {
          expect(height).toBeGreaterThanOrEqual(20);
          expect(width).toBeGreaterThanOrEqual(40);
        }
        buttons.forEach((a, i) =>
          buttons.slice(i + 1).forEach((b) => expect(overlap(a, b)).toBe(false)),
        );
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
    const { band, attacks, side, mates, answers, prompt, wildCard, playerCard } = layout;
    const screen = { x: 0, y: 0, ...ui };
    const { messageHeight, promptGap } = battleBandStyle(ui);
    const short = battleLayout(ui, {
      trust: true,
      creatureSize: creatureSize(ui),
      attacks: 2,
      side: SIDE,
      bandHeight: messageHeight,
    });

    it('keeps the attacks, or the buttons, in the band, under the line', () => {
      expect(layout.paged).toBe(true);
      expect(inside(band, screen)).toBe(true);
      for (const r of [...attacks, ...side.buttons, ...mates, ...answers]) {
        expect(inside(r, band)).toBe(true);
        expect(r.y).toBeGreaterThanOrEqual(prompt.y + prompt.lineHeight + promptGap);
      }
    });

    it('gives each family its row (#602)', () => {
      expect([...new Set(side.buttons.map(({ y }) => y))]).toHaveLength(3);
      expect(side.dividers).toEqual([]);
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
