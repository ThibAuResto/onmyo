import { CLIMAX_IDS, climaxFoe } from '../../../data/climax';
import { describe, expect, it } from 'vitest';
import { SPELLS } from '../../../data/combat/capture';
import { ATTACKS, SPECIES } from '../../../data/combat/creatures';
import { TYPES, type TypeId } from '../../../data/combat/types';
import { EXAMS, type ExamDef } from '../../../data/exams';
import { HOUSE_IDS } from '../../../data/houses';
import { DUELS, type DuelDef } from '../../../data/duels';
import { QUESTIONS, TELLS } from '../../../data/machiyoi';
import { TEXTS } from '../../../data/i18n/texts';
import { battleBandStyle, battleCardStyle, PANEL } from '../../../data/ui/washi';
import type { Cast, Hit } from '../combat/Battle';
import {
  castLines,
  forbiddenLine,
  healLines,
  noHealLine,
  shieldLines,
  slowLines,
  hitLines,
  joinLines,
  matchupLine,
  type Line,
} from '../combat/battleMessages';
import type { AttackDef, BattleSpell, CaptureMethod } from '../combat/model';
import { TIPS } from '../help/tips';
import { LOCALES } from '../i18n/locale';
import { Translator, type TextParams } from '../i18n/Translator';
import { BASE, HUGE_UI, narrowestUi, UI_REFERENCE, type Size } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { fitText, measureText } from '../text/textLayout';
import keyboard from '../../../data/input/keyboard.json';
import { controlNameKey } from '../input/controls';
import { parseMapping } from '../input/mapping';
import { badgeWidth, battleLayout, faceOf, trustBoxesWidth } from './battleLayout';
import { ATTACK_SLOTS, buttonName, byFamily, familyName, type SideItem } from './battleMenu';

// GAME_DESIGN.md §9.1, « Rien ne déborde »: every battle text, in both
// languages, with every creature and attack, on the narrowest interface, and
// on the compact one of the largest text size (#137).
const names = [
  ...Object.values(SPECIES).map((s) => s.name),
  ...HOUSE_IDS.map((house) => climaxFoe('year6', house).name),
];
const attacks: AttackDef[] = Object.values(ATTACKS);
/** HP never reach 3 digits: the widest damage and HP the texts get. */
const MAX_HP = Math.max(...Object.values(SPECIES).map((s) => s.hp));

/** The value, or a failed test if there is none. */
function defined<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) throw new Error('Expected a value');
  return value;
}
const width = (text: string, font: Parameters<typeof metricsOf>[0], size: number): number =>
  measureText(text, metricsOf(font), size);

/** The keys named in the help texts. */
const mapping = parseMapping(keyboard);
const keys = (t: Translator): { key: string; move: string } => ({
  key: t.t(controlNameKey(mapping, 'confirm')),
  move: t.t(controlNameKey(mapping, 'move')),
});

/** Every message a hit of the `side` can make, for every pair of creatures and every attack. */
function hitMessages(side: Hit['attacker']): Line[][] {
  const messages: Line[][] = [];
  for (const attack of attacks) {
    for (const [matchup, effectiveness] of [
      ['weak', 0.5],
      ['neutral', 1],
      ['strong', 2],
    ] as const) {
      for (const [attacker, flags] of [
        [
          'player',
          [
            { amplified: true, parried: false, guarded: false },
            { amplified: false, parried: false, guarded: false },
          ],
        ],
        // Without a guard, the same message less a line.
        [
          'foe',
          [
            { amplified: false, parried: true, guarded: true },
            { amplified: false, parried: false, guarded: true },
          ],
        ],
      ] as const) {
        if (attacker !== side) continue;
        for (const flag of flags) {
          const hit: Hit = {
            attacker,
            target: attacker === 'player' ? 'foe' : 'player',
            attack,
            damage: MAX_HP,
            effectiveness,
            matchup,
            ...flag,
          };
          for (const a of names) for (const b of names) messages.push(hitLines(hit, a, b));
        }
      }
    }
  }
  return messages;
}

/** Every message a capture spell can make. */
function castMessages(): Line[][] {
  const messages: Line[][] = [];
  for (const method of ['tame', 'bind'] as CaptureMethod[]) {
    for (const held of [true, false]) {
      const cast: Cast = { method, held, trust: 0 };
      for (const name of names) {
        for (const captured of [true, false]) {
          messages.push(castLines(cast, captured, SPELLS[method], name));
        }
      }
    }
  }
  return messages;
}

/** The same sentences come back in thousands of messages: each is translated once. */
class OnceTranslator extends Translator {
  private readonly said = new Map<string, string>();

  override t(key: string, params?: TextParams): string {
    const id = params === undefined ? key : `${key} ${JSON.stringify(params)}`;
    const said = this.said.get(id) ?? super.t(key, params);
    this.said.set(id, said);
    return said;
  }
}

const SPELL_ITEMS = (Object.keys(SPELLS) as BattleSpell[]).map((method): SideItem => ({
  kind: 'spell',
  method,
}));
const TEAM_ITEMS: readonly SideItem[] = [{ kind: 'order' }, { kind: 'switch' }];
/** From every spell to a single one; the order only where there is a team to order. */
const SIDES: readonly (readonly SideItem[])[] = [
  [...SPELL_ITEMS, ...TEAM_ITEMS],
  SPELL_ITEMS,
  ...SPELL_ITEMS.map((spell) => [spell, { kind: 'switch' } as const]),
];

const holds = (ui: Size): void => {
  const B = battleBandStyle(ui);
  const familyCells = (side: readonly SideItem[], t = new OnceTranslator(TEXTS, 'fr')) =>
    byFamily(side).map((group) => ({
      name: width(t.t(familyName(group)), B.spells.font, B.spells.size),
      holds: group.items.length === 1 ? 0 : group.items.length,
    }));
  const C = battleCardStyle(ui);
  const textMetrics = metricsOf(B.text.font);
  const layout = battleLayout(ui, {
    trust: true,
    creatureSize: (96 * ui.width) / BASE.width,
    attacks: ATTACK_SLOTS,
    families: familyCells(SIDES[0] ?? []),
  });
  /** Messages and gestures show in the shorter band. */
  const short = battleLayout(ui, {
    trust: true,
    creatureSize: (96 * ui.width) / BASE.width,
    attacks: ATTACK_SLOTS,
    families: [],
    bandHeight: B.messageHeight,
  });
  for (const locale of LOCALES) {
    const t = new OnceTranslator(TEXTS, locale);
    const fits = (text: string, area: { width: number; maxLines: number }): void => {
      expect(fitText(text, textMetrics, B.text.size, area), text).toMatchObject({ fits: true });
    };

    /** Tens of thousands: one assertion for them all, that names whichever do not fit. */
    const allFit = (messages: Line[][]): void => {
      const tooLong = messages
        .map((lines) => joinLines(lines, t))
        .filter((text) => !fitText(text, textMetrics, B.text.size, short.message).fits);
      expect(tooLong).toEqual([]);
    };

    it.each(['player', 'foe'] as const)(
      `${locale}: each hit of the %s fits in ${B.messageLines} lines`,
      (side) => allFit(hitMessages(side)),
    );

    it(`${locale}: each message fits in ${B.messageLines} lines`, () => {
      allFit(castMessages());
      // The exams of care (#423): all they say, of every creature they may set loose.
      for (const exam of Object.values<ExamDef>(EXAMS)) {
        const { care } = exam;
        if (care === undefined) continue;
        for (const { name } of exam.creatures.map((id) => SPECIES[id])) {
          const alone = [
            care.comes,
            care.struck,
            ...(care.notYet === undefined ? [] : [care.notYet]),
          ];
          for (const key of alone) {
            expect(t.t(key, { name }), key).not.toBe(key);
            fits(t.t(key, { name }), short.message);
          }
          const { incantation, name: spell } = SPELLS[care.calms];
          for (const key of [care.calm, care.calmer]) {
            const casts = t.t('capture.casts', { spell: t.t(spell), incantation });
            fits(`${casts} ${t.t(key, { name })}`, short.message);
          }
        }
      }
      // The climax (#421): what it asks, and when it gives in.
      for (const id of CLIMAX_IDS) {
        for (const house of HOUSE_IDS) {
          const { name } = climaxFoe(id, house);
          for (const key of ['goal', 'yields']) {
            fits(t.t(`battle.climax.${key}`, { name }), short.message);
          }
        }
      }
      // A vigil (#495): who comes, who watches there, and what they do.
      for (const name of names) {
        for (const key of ['appears', 'tame', 'bind', 'ordered', 'spent']) {
          fits(t.t(`battle.vigil.${key}`, { name }), short.message);
        }
        for (const friend of names) {
          fits(t.t('battle.vigil.comes', { name, friend }), short.message);
        }
      }
      // The school rule, at its widest: rank 7 against year 6.
      for (const name of names) {
        fits(forbiddenLine(name, 7, 6)(t), short.message);
        fits(noHealLine('full', name)(t), short.message);
        fits(noHealLine('spent', name)(t), short.message);
        fits(joinLines(healLines(SPELLS.heal, name, 99), t), short.message);
        for (const landed of [true, false])
          for (const said of [
            slowLines(SPELLS.slow, landed),
            shieldLines(SPELLS.shield, name, landed),
          ])
            fits(joinLines(said, t), short.message);
      }
      for (const name of names) {
        for (const key of ['battle.appears', 'battle.fled', 'battle.lost']) {
          fits(t.t(key, { name }), short.message);
        }
      }
      // A duel's messages, with every challenger and every creature of the bestiary.
      for (const duel of Object.values(DUELS)) {
        const rival = t.t(duel.name);
        for (const name of names) {
          for (const key of ['battle.duel.sends', 'battle.duel.down', 'battle.duel.won']) {
            fits(t.t(key, { name, rival }), short.message);
          }
        }
        const { banter }: DuelDef = duel;
        for (const key of Object.values(banter ?? {}).flat()) {
          expect(t.t(key), key).not.toBe(key);
          fits(t.t('battle.duel.says', { rival, words: t.t(key) }), short.message);
        }
      }
    });

    it(`${locale}: the menu's line says what each spell does`, () => {
      const lines = ['tame', 'bind', 'bindNow', 'heal', 'shield', 'slow', 'calm', 'spent', 'rank'];
      for (const name of names) {
        for (const line of lines) {
          const said = t.t(`battle.spell.${line}`, { name, rank: 7 });
          expect(said).not.toMatch(/^battle\.|\{\{/);
          fits(said, layout.menuLine);
          // Clear of the cross in the corner of the band (#604).
          const clear = layout.menuLine.width - (PANEL.seal.size - B.pad.right);
          expect(width(said, B.text.font, B.text.size), said).toBeLessThanOrEqual(clear);
        }
        fits(noHealLine('full', name)(t), layout.menuLine);
      }
      // In the exams of care, what has to be done first.
      for (const { care } of Object.values<ExamDef>(EXAMS)) {
        if (care?.notYet !== undefined) fits(t.t(care.notYet), layout.menuLine);
      }
    });

    it(`${locale}: the menu's line holds the question and every effectiveness`, () => {
      for (const name of names) {
        fits(t.t('battle.choose', { name }), layout.menuLine);
        for (const key of ['battle.team.choose', 'battle.team.chooseDown'])
          fits(t.t(key, { name }), layout.prompt);
        for (const attack of attacks) {
          for (const matchup of ['strong', 'weak'] as const) {
            fits(defined(matchupLine(attack.name, matchup, name))(t), layout.menuLine);
          }
        }
      }
    });

    it(`${locale}: each gesture's instruction fits above its bar`, () => {
      fits(t.t('battle.gesture.tap', keys(t)), short.gesture.text);
      fits(t.t('battle.gesture.hold', keys(t)), short.gesture.text);
      // What a landed gesture says while its zone bursts.
      for (const key of ['battle.amplified', 'battle.strengthened', 'battle.parried']) {
        fits(t.t(key), short.gesture.text);
      }
      for (const name of names) fits(t.t('battle.parry', { ...keys(t), name }), short.gesture.text);
    });

    it(`${locale}: a creature that refuses to attack fits the message (#57)`, () => {
      for (const name of names) fits(t.t('battle.disobeys', { name }), short.message);
    });

    it(`${locale}: each explanation fits the message, its keys named`, () => {
      for (const tip of TIPS) {
        const text = t.t(`battle.tip.${tip}`, keys(t));
        expect(text).not.toMatch(/^battle\.|\{\{/);
        fits(text, short.message);
      }
    });

    it(`${locale}: each question fits the message, and each answer its row (#545)`, () => {
      const said = QUESTIONS.flatMap(({ asks, toldTrue, spared }) => [asks, toldTrue, spared]);
      for (const key of [TELLS, 'machiyoi.appears', 'machiyoi.goal', 'machiyoi.yields', ...said]) {
        expect(t.t(key), key).not.toBe(key);
        fits(t.t(key), short.message);
      }
      fits(t.t('machiyoi.answer'), layout.prompt);
      expect(layout.answers).toHaveLength(2);
      const room = defined(layout.answers[0]).width - 2 * B.grid.padX;
      for (const { truth, spare } of QUESTIONS)
        for (const key of [spare, ...(typeof truth === 'string' ? [truth] : Object.values(truth))])
          expect(width(t.t(key), B.attack.font, B.attack.size), key).toBeLessThanOrEqual(room);
    });

    it(`${locale}: each attack fits beside another and the families, its icon, badge and gesture included`, () => {
      const room = defined(layout.attacks[0]).width - 2 * B.grid.padX;
      for (const attack of attacks) {
        const name = width(t.t(attack.name), B.attack.font, B.attack.size);
        expect(name + B.icon.gap + B.icon.size, attack.name).toBeLessThanOrEqual(room);
        const type = TYPES[attack.type as TypeId];
        const badge = badgeWidth(B.badge, width(t.t(type.name), 'strong', B.badge.nameSize));
        const tag = width(
          t.t(`battle.gestureTag.${attack.gesture.kind}`),
          B.gestureTag.font,
          B.gestureTag.size,
        );
        expect(badge + B.gestureTag.gap + tag, attack.name).toBeLessThanOrEqual(room);
      }
    });

    it(`${locale}: the families and what they hold fit their cells, whatever is known (#604)`, () => {
      const named = (key: string): number => {
        expect(t.t(key), key).not.toBe(key);
        return width(t.t(key), B.spells.font, B.spells.size);
      };
      for (const side of SIDES) {
        const groups = byFamily(side);
        const { families, pages } = battleLayout(ui, {
          trust: false,
          creatureSize: 96,
          attacks: ATTACK_SLOTS,
          families: familyCells(side, t),
        });
        expect(families).toHaveLength(groups.length);
        groups.forEach((group, i) => {
          const cell = defined(families[i]);
          const room = cell.text.width - 2 * B.families.padX;
          expect(named(familyName(group)), group.family).toBeLessThanOrEqual(room);
          // Under the cursor, the line names what it opens.
          fits(`${group.items.map((item) => t.t(buttonName(item))).join(', ')}.`, layout.menuLine);
          defined(pages[i]).forEach(({ text, beside }, at) => {
            const item = defined(group.items[at]);
            // Beside its drawing, its gesture is under it, or at the other end.
            const gesture =
              item.kind === 'spell' && beside
                ? width(
                    t.t(`battle.gestureTag.${SPELLS[item.method].gesture.kind}`),
                    B.gestureTag.font,
                    B.gestureTag.size,
                  )
                : 0;
            const name = named(buttonName(item));
            const stacked = text.height >= 2 * B.attack.lineHeight;
            const taken = stacked ? Math.max(name, gesture) : name + B.gestureTag.gap + gesture;
            expect(taken, buttonName(item)).toBeLessThanOrEqual(text.width - 2 * B.grid.padX + 1);
          });
        });
      }
      fits(t.t('battle.team.line'), layout.menuLine);
    });

    it(`${locale}: each creature fits its cell of the team, beside its picture (#606)`, () => {
      const cell = defined(layout.mates[0]);
      const face = faceOf(cell, B);
      const room = cell.width - face.width - 2 - 2 * B.grid.padX;
      const states = ['battle.team.ko', 'battle.team.out'].map((key) => t.t(key));
      states.push(t.t('battle.hp', { hp: MAX_HP, max: MAX_HP }));
      const state = Math.max(...states.map((s) => width(s, B.gestureTag.font, B.gestureTag.size)));
      for (const { name, type } of Object.values(SPECIES)) {
        expect(width(name, B.attack.font, B.attack.size), name).toBeLessThanOrEqual(room);
        const typed = badgeWidth(B.badge, width(t.t(TYPES[type].name), 'strong', B.badge.nameSize));
        const badge = B.face.named ? typed : B.badge.height;
        expect(badge + B.gestureTag.gap + state, name).toBeLessThanOrEqual(room);
      }
    });

    it(`${locale}: each creature's name and badge fit its card`, () => {
      for (const species of Object.values(SPECIES)) {
        const name = width(species.name, C.name.font, C.name.size);
        const type = TYPES[species.type];
        const badge = badgeWidth(C.badge, width(t.t(type.name), 'strong', C.badge.nameSize));
        expect(name + C.nameGap + badge, species.name).toBeLessThanOrEqual(
          layout.wildCard.nameRow.width,
        );
      }
    });

    it(`${locale}: the shiki's HP leave its bar room, and trust fits its row`, () => {
      const hp = t.t('battle.hp', { hp: MAX_HP, max: MAX_HP });
      const bar =
        layout.playerCard.hpRow.width - C.hp.textGap - width(hp, C.hp.text.font, C.hp.text.size);
      expect(bar).toBeGreaterThanOrEqual(80);
      const { trust } = C;
      const label = width(t.t('capture.trustLabel'), trust.text.font, trust.text.size);
      const count = width(`${trust.boxes}/${trust.boxes}`, trust.text.font, trust.text.size);
      const row = label + trust.textGap + trustBoxesWidth() + trust.textGap + count;
      expect(row).toBeLessThanOrEqual(defined(layout.wildCard.trustRow).width);
    });
  }
};

describe('the battle screen holds every text', () => holds(narrowestUi(BASE, UI_REFERENCE)));
describe('the compact battle screen holds every text', () => holds(HUGE_UI));
