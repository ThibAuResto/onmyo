import { describe, expect, it } from 'vitest';
import { CEREMONY } from '../../data/ceremony';
import { DIALOGUES } from '../../data/dialogues';
import { TEXTS } from '../../data/i18n/texts';
import { leaningOf } from '../../data/duels';
import { REFUSAL } from '../../data/refusal';
import { SILENT } from '../../data/silent';
import { HOUSE_IDS, shikiOf, type HouseId } from '../../data/houses';
import { lessonOf } from '../../data/lessons';
import { CAST, SCENES } from '../../data/story';
import { YEAR_1_BEATS } from '../../data/year1';
import { YEAR_2_BEATS } from '../../data/year2';
import { YEAR_3_BEATS } from '../../data/year3';
import { YEAR_4_BEATS } from '../../data/year4';
import { YEAR_5, YEAR_5_BEATS } from '../../data/year5';
import type { StoryEnding } from '../core/combat/model';
import { Translator } from '../core/i18n/Translator';
import { Progress } from '../progress/installProgress';
import { parseGameSave, snapshotGame } from '../save/gameSave';
import {
  barriersIn,
  castIn,
  companionOf,
  crowdIn,
  decorIn,
  endingNow,
  heldBack,
  objectiveOf,
  sceneAsked,
  sceneIn,
  sceneOn,
  stepOf,
  tellingOf,
  toldNow,
  tracesIn,
} from './storyNow';

const BOND = { method: 'bind', morale: -4, loyalty: 1, mayTurnDark: false } as const;

/** Four years behind, whole: every spell, a creature each, how each climax went. */
function finished(ending: StoryEnding, house: HouseId = 'ardemont'): Progress {
  const progress = new Progress();
  progress.join(house);
  const years = [
    [['tame', 'bind'], 'iwabe', YEAR_1_BEATS, 'year1'],
    [['heal', 'reveal'], 'tadoro', YEAR_2_BEATS, 'year2'],
    [['light'], 'isabi', YEAR_3_BEATS, 'year3'],
    [['shield'], 'obiko', YEAR_4_BEATS, 'year4'],
  ] as const;
  for (const [spells, species, beats, climax] of years) {
    progress.learn(spells);
    progress.record({ species, ...BOND });
    for (const beat of beats) progress.live(beat);
    progress.endClimax(climax, ending);
    if (climax !== 'year4') progress.nextYear();
  }
  return progress;
}

const reload = (progress: Progress): Progress => {
  const place = { zone: 'port', spawn: 'pier' } as const;
  const save = parseGameSave(
    JSON.parse(JSON.stringify(snapshotGame(progress, place, new Date(0)))) as unknown,
  );
  return Progress.restore(save);
};

describe('year 5 (#450)', () => {
  it.each(['soothed', 'repelled'] as const)('goes on from a finished year 4, %s', (ending) => {
    const before = finished(ending);
    const progress = reload(before);
    progress.nextYear();
    expect(progress.year).toBe(5);
    expect(progress.house).toBe(before.house);
    expect(progress.bonds).toEqual(before.bonds);
    expect(endingNow(progress)).toBe(ending);
    for (const spell of ['tame', 'bind', 'heal', 'reveal', 'light', 'shield'] as const)
      expect(progress.knows(spell)).toBe(true);
    for (const beat of [...YEAR_1_BEATS, ...YEAR_2_BEATS, ...YEAR_3_BEATS, ...YEAR_4_BEATS])
      expect(progress.has(beat)).toBe(true);
    // And kept so by a save of the fifth year.
    expect(reload(progress)).toEqual(progress);
  });

  it('stops where its story does, and says so', () => {
    const progress = finished('soothed');
    progress.nextYear();
    expect(YEAR_5.some((step) => step.id === stepOf(progress))).toBe(true);
    expect(objectiveOf(progress)).not.toBeNull();
  });

  it.each([
    ['ardemont', 'sylvegarde'],
    ['sagemer', 'ardemont'],
    ['sylvegarde', 'sagemer'],
  ] as const)('%s: Ren watches over the guardian of %s', (house, his) => {
    const progress = finished('soothed', house);
    progress.nextYear();
    progress.live('y5Landed');
    progress.live('y5Back');
    for (const beat of ['y5SeenSensei', 'y5SeenMio', 'y5SeenKiku'] as const) progress.live(beat);
    expect(stepOf(progress)).toBe('y5Vigil');
    const cast = CAST.filter((c) => c.zone === 'shrine' && c.steps.includes('y5Vigil'));
    const places = new Map(cast.map((c) => [c.point, { x: 0, y: 0, width: 1, height: 1 }]));
    const here = new Map(castIn('shrine', [], places, progress).map((npc) => [npc.name, npc]));
    expect([...here.keys()].sort()).toEqual(
      ['rival', 'renShiki', ...HOUSE_IDS.map((id) => `guardian-${id}`)].sort(),
    );
    expect(here.get('renShiki')?.sheet).toBe(shikiOf(his));
    expect(here.get(`guardian-${his}`)?.dialogue).toBe('y5RenGuardianSleeps');
    expect(tellingOf('shrine', `guardian-${his}`, progress)?.dialogue).toBe('y5RenGuardianSleeps');
    expect(tellingOf('shrine', `guardian-${house}`, progress)?.dialogue).toBe('y5OtherGuardian');
    expect(tellingOf('shrine', 'rival', progress)?.beat).toBe('y5RenVigil');
    progress.live('y5RenVigil');
    expect(tellingOf('shrine', 'rival', progress)?.dialogue).not.toBe('y5RenVigil');
  });

  it('has everyone at one table for the feast, but Ren keeps a place', () => {
    const table = CAST.filter((c) => c.steps.includes('y5Feast') && c.zone !== 'shrine');
    expect(new Set(table.map((c) => c.zone))).toEqual(new Set(['outdoor']));
    for (const npc of ['mio', 'nao', 'kiku', 'yuki', 'sensei', 'ume', 'toki', 'sora', 'rival'])
      expect(table.filter((c) => c.npc === npc)).toHaveLength(1);
    const petal = SCENES.find((scene) => scene.beat === 'y5Petal');
    expect(petal?.act).toBe('petalFalls');
  });

  it('opens the valley after Hodoki, up to a rope that shuts it, and there a creature is caught (#454)', () => {
    const progress = finished('soothed');
    expect(heldBack('outdoor', 'valley', progress)).toBeNull();
    const roadShut = (): boolean =>
      decorIn('outdoor', progress).some(([prop, x]) => prop === 'fieldGate' && x > 20);
    expect(roadShut()).toBe(true);
    progress.nextYear();
    expect(roadShut()).toBe(false);
    expect(heldBack('outdoor', 'valley', progress)).toBe('y5ValleyLater');
    progress.learn(['untie']);
    for (const beat of YEAR_5_BEATS.slice(0, YEAR_5_BEATS.indexOf('y5ValleyIn')))
      progress.live(beat);
    expect(stepOf(progress)).toBe('y5Valley');
    expect(heldBack('outdoor', 'valley', progress)).toBeNull();
    expect(sceneIn('valley', progress)?.beat).toBe('y5ValleyIn');
    const hoshi = tellingOf('valley', 'sensei', progress);
    expect(hoshi?.beat).toBe('y5RopeSeen');
    progress.live('y5RopeSeen');
    expect(tellingOf('valley', 'sensei', progress)?.dialogue).toBe('y5RopeStill');
    expect(stepOf(progress)).toBe('y5Catch');
    progress.record({ species: 'hanobu', ...BOND });
    expect(stepOf(progress)).not.toBe('y5Catch');
    expect(barriersIn('valley', progress).map(([prop]) => prop)).toEqual(['ofudaRope']);
  });

  it.each([
    ['ardemont', 'sylvegarde'],
    ['sagemer', 'ardemont'],
    ['sylvegarde', 'sagemer'],
  ] as const)('%s: the guardian of %s goes out, and the spring turns (#455)', (house, his) => {
    const progress = finished('soothed', house);
    progress.nextYear();
    progress.learn(['untie']);
    progress.record({ species: 'hanobu', ...BOND });
    for (const beat of YEAR_5_BEATS.slice(0, YEAR_5_BEATS.indexOf('y5GuardianGone')))
      progress.live(beat);
    expect(stepOf(progress)).toBe('y5Guardian');
    const { npc } = CEREMONY.guardians[his];
    const points = new Map(
      CAST.filter((c) => c.zone === 'shrine').map((c) => [
        c.point,
        { x: 0, y: 0, width: 1, height: 1 },
      ]),
    );
    const here = () => castIn('shrine', [], points, progress).map(({ name }) => name);
    for (const name of [npc, 'rival', 'renShiki', 'priest']) expect(here()).toContain(name);
    const all = new Map([['court', { x: 0, y: 0, width: 9, height: 9 }]]);
    expect(sceneOn('shrine', all, { x: 1, y: 1 }, progress)?.act).toBe('guardianGoes');
    progress.live('y5GuardianGone');
    expect(stepOf(progress)).not.toBe('y5Guardian');
    // His place is empty, but for a coat; Ren stays by it.
    expect(here()).not.toContain(npc);
    expect(here()).toContain('rival');
    expect(here().filter((name) => name.startsWith('guardian-'))).toHaveLength(2);
    expect(decorIn('shrine', progress).filter(([prop]) => prop === 'renCoat')).toHaveLength(1);
    expect(tellingOf('hall', 'sora', reload(progress))?.dialogue).toBe('y5RainSora');
  });

  it("lays the council's book on the table, then the five fragments (#456)", () => {
    const progress = finished('soothed');
    progress.nextYear();
    progress.learn(['untie']);
    progress.record({ species: 'hanobu', ...BOND });
    for (const beat of YEAR_5_BEATS.slice(0, YEAR_5_BEATS.indexOf('y5BookGiven')))
      progress.live(beat);
    expect(stepOf(progress)).toBe('y5Register');
    expect(sceneIn('classroom', progress)?.act).toBe('bookGiven');
    progress.live('y5BookGiven');
    expect(stepOf(progress)).toBe('y5Assemble');
    // Never by itself: only once the player talks to Yuki (#483).
    expect(sceneIn('classroom', progress, 'enter')).toBeNull();
    expect(sceneIn('classroom', progress, 'step')).toBeNull();
    expect(sceneAsked('classroom', 'yuki', reload(progress))?.act).toBe('truthAssembled');
    expect(sceneAsked('classroom', 'kiku', progress)).toBeNull();
  });

  it('splits the great hall by a line of chalk, and carries words over it (#457)', () => {
    const progress = finished('soothed');
    progress.nextYear();
    progress.learn(['untie']);
    progress.record({ species: 'hanobu', ...BOND });
    for (const beat of YEAR_5_BEATS.slice(0, YEAR_5_BEATS.indexOf('y5Confronted')))
      progress.live(beat);
    expect(stepOf(progress)).toBe('y5Truth');
    const hall = new Map([['truth', { x: 7, y: 10, width: 5, height: 1 }]]);
    expect(sceneOn('hall', hall, { x: 9, y: 10 }, progress)?.act).toBe('directorOwns');
    const chalk = () => decorIn('hall', progress).map(([prop]) => prop);
    expect(chalk()).not.toContain('chalkLine');
    progress.live('y5Confronted');
    expect(stepOf(progress)).toBe('y5Chalk');
    expect(chalk()).toEqual(expect.arrayContaining(['chalkLine', 'mealTable']));
    // Whoever is spoken to first asks, the other answers, then the first hears it.
    const says = (npc: string) => {
      const told = tellingOf('hall', npc, progress);
      return told === null ? null : toldNow(told.dialogue, progress);
    };
    expect([says('caretaker'), says('kiku')]).toEqual(['y5CaretakerAsks', 'y5KikuAsks']);
    progress.live('y5SeenShut');
    expect(says('kiku')).toBe('y5KikuAnswers');
    expect(says('caretaker')).toBe('y5CaretakerSays');
    progress.live('y5SeenOpen');
    expect(says('caretaker')).toBe('y5CaretakerHears');
    // Mio's question weighs nothing, whatever is said.
    const { chat } = tellingOf('hall', 'mio', progress) ?? {};
    expect(chat?.[0]?.replies).toHaveLength(3);
    expect(chat?.[0]?.replies.every(({ morale }) => morale === undefined)).toBe(true);
    expect(tellingOf('shrine', 'rival', progress)?.dialogue).toBe('y5RenOfHim');
    progress.live('y5SideShut');
    progress.live('y5MioAsked');
    expect(stepOf(reload(progress))).not.toBe('y5Chalk');
  });

  it.each([
    ['told the truth, then helped', ['y3HoshiAsked', 'y3ToldHoshi', 'y4HelpedHoshi'], 2],
    ['lied', ['y3HoshiAsked'], 1],
    ['says nothing of what an older save lacks', [], 0],
  ] as const)('has Sensei Hoshi remember: %s (#458)', (_, beats, lines) => {
    const lived = new Set<string>(beats);
    const told = SILENT.remembers.filter(
      ({ needs, without }) =>
        needs.every((beat) => lived.has(beat)) && (without === null || !lived.has(without)),
    );
    expect(told).toHaveLength(lines);
  });

  it('opens on the silent valley, once the rope is untied (#458)', () => {
    const progress = finished('soothed');
    progress.nextYear();
    progress.learn(['untie']);
    progress.record({ species: 'hanobu', ...BOND });
    for (const beat of YEAR_5_BEATS.slice(0, YEAR_5_BEATS.indexOf('y5RopeUntied')))
      progress.live(beat);
    expect(stepOf(progress)).toBe('y5Rope');
    expect(decorIn('valley', progress).map(([prop]) => prop)).toContain('ofudaRope');
    progress.live('y5RopeUntied');
    expect(decorIn('valley', progress).map(([prop]) => prop)).not.toContain('ofudaRope');
    expect(crowdIn('valley', progress)?.mood).toBe('ranks');
    // He asks, and nobody can say yes.
    expect(DIALOGUES[SILENT.hoshi.asks].choices).toHaveLength(2);
    const t = new Translator(TEXTS, 'fr');
    expect(DIALOGUES[SILENT.hoshi.asks].choices.map((key) => t.t(key)).join(' ')).not.toMatch(
      /oui/i,
    );
    for (const beat of ['y5SilentIn', 'y5SmallUntied', 'y5SecondUntied', 'y5HoshiTold'] as const)
      progress.live(beat);
    expect(stepOf(progress)).not.toBe('y5Silent');
    expect(crowdIn('valley', reload(progress))).not.toBeNull();
  });

  it('has the player bar the torii, then Ren leaves the school (#459)', () => {
    const progress = finished('soothed');
    progress.nextYear();
    progress.learn(['untie']);
    progress.record({ species: 'hanobu', ...BOND });
    for (const beat of YEAR_5_BEATS.slice(0, YEAR_5_BEATS.indexOf('y5RenBarred')))
      progress.live(beat);
    expect(stepOf(progress)).toBe('y5Duel');
    expect(heldBack('outdoor', 'shrine', progress)).toBe('y5WaitHere');
    progress.live('y5RenBarred');
    expect(heldBack('outdoor', 'shrine', progress)).not.toBe('y5WaitHere');
    const points = new Map(
      CAST.filter((c) => c.zone === 'outdoor').map((c) => [
        c.point,
        { x: 0, y: 0, width: 1, height: 1 },
      ]),
    );
    const { name, sheet } = { name: 'rival', sheet: 'ren' } as const;
    const usual = [
      { name, sheet, tile: { x: 1, y: 1 }, facing: 'down', dialogue: 'y5Ren' },
    ] as const;
    expect(castIn('outdoor', usual, points, progress).map((npc) => npc.name)).not.toContain(name);
  });

  it('teaches Hodoki, then has it tried on a rope that shuts the way until it is open', () => {
    const progress = finished('soothed');
    progress.nextYear();
    for (const beat of [
      'y5Landed',
      'y5Back',
      'y5SeenSensei',
      'y5SeenMio',
      'y5SeenKiku',
      'y5RenVigil',
    ] as const)
      progress.live(beat);
    expect(stepOf(progress)).toBe('y5Lesson');
    expect(lessonOf('outdoor', 'kiku', 5, 'y5Lesson')).toBe('untieYear5');
    const bonds = [...progress.bonds];
    progress.learn(['untie']);
    expect(stepOf(progress)).toBe('y5Knot');
    expect(barriersIn('outdoor', progress).map(([prop]) => prop)).toContain('ofudaRope');
    progress.live('y5FirstKnot');
    expect(barriersIn('outdoor', progress).map(([prop]) => prop)).not.toContain('ofudaRope');
    // It never undoes a bond (GAME_DESIGN.md §5.4).
    expect(progress.bonds).toEqual(bonds);
    expect(reload(progress).knows('untie')).toBe(true);
  });

  describe('the night of the parade (#460)', () => {
    const eve = (): Progress => {
      const progress = finished('soothed');
      progress.nextYear();
      progress.learn(['untie']);
      progress.record({ species: 'hanobu', ...BOND });
      for (const beat of YEAR_5_BEATS.slice(0, YEAR_5_BEATS.indexOf('y5ShutIn')))
        progress.live(beat);
      return progress;
    };

    it('shuts everyone in, and nobody goes round Mio nor through the parade', () => {
      const progress = eve();
      expect(stepOf(progress)).toBe('y5Barricade');
      expect(sceneIn('hall', progress)?.beat).toBe('y5ShutIn');
      for (const to of ['fields', 'valley', 'pass', 'shrine'] as const)
        expect(heldBack('outdoor', to, progress), to).toBe('y5NobodyOut');
      expect(decorIn('outdoor', progress).map(([prop]) => prop)).toContain('barredGate');
      progress.live('y5GateGives');
      expect(stepOf(progress)).toBe('y5Parade');
      expect(crowdIn('outdoor', progress)?.facing).toBe('up');
      const props = decorIn('outdoor', progress).map(([prop]) => prop);
      expect(props).toContain('fallenGate');
      expect(props).not.toContain('barredGate');
    });

    it.each([
      ['soothed', 'fallenWing', 'strawMats', 'right'],
      ['repelled', 'strawMats', 'fallenWing', 'left'],
    ] as const)('%s: leaves its own loss, there for good', (ending, left, other, facing) => {
      const progress = eve();
      progress.live('y5ShutIn');
      progress.live('y5GateGives');
      progress.endClimax('year5', ending);
      expect(stepOf(progress)).toBe('y5After');
      expect(crowdIn('outdoor', progress)?.facing).toBe(facing);
      const now = () => decorIn('outdoor', progress).map(([prop]) => prop);
      expect(now().includes('ofudaRope')).toBe(ending === 'repelled');
      expect(now()).not.toContain(left);
      progress.live('y5ParadeOver');
      expect(crowdIn('outdoor', progress)).toBeNull();
      expect(now()).not.toContain('ofudaRope');
      for (const step of ['y5After', 'later'] as const) {
        if (step === 'later')
          for (const beat of ['y5KikuAgain', 'y5NaoAgain', 'y5MioAgain'] as const)
            progress.live(beat);
        expect(now(), step).toContain(left);
        expect(now(), step).not.toContain(other);
      }
      expect(stepOf(reload(progress))).not.toBe('y5After');
    });
  });

  it('has what the founder wrote untied, then revealed, and Ren only half come back (#461)', () => {
    const progress = finished('soothed');
    progress.nextYear();
    progress.learn(['untie']);
    progress.record({ species: 'hanobu', ...BOND });
    for (const beat of YEAR_5_BEATS.slice(0, YEAR_5_BEATS.indexOf('y5RenFound')))
      progress.live(beat);
    progress.endClimax('year5', 'soothed');
    expect(stepOf(progress)).toBe('y5Hearth');
    // The way there is open, and the words do not show before the rope is untied.
    expect(barriersIn('outdoor', progress).map(([prop]) => prop)).toEqual(['portGate']);
    expect(tracesIn('hearth', progress)).toEqual([]);
    const moss = () =>
      decorIn('hearth', progress).filter(([prop]) => prop.startsWith('mossRope')).length;
    expect(moss()).toBe(1);
    progress.live('y5StoneUntied');
    expect(moss()).toBe(0);
    expect(tracesIn('hearth', progress).map((trace) => trace.name)).toContain('refusal');
    progress.live('y5StoneRead');
    expect(stepOf(progress)).not.toBe('y5Hearth');
    expect(tellingOf('house', 'nao', progress)?.dialogue).toBe('y5RenBowl');
    expect([REFUSAL.keeps[leaningOf(10)], REFUSAL.keeps[leaningOf(-10)]]).toEqual([
      'y5RenNotEnough',
      'y5RenOneCould',
    ]);
  });

  it('has one untied, walked home, then the door, and stops as the sixth year opens (#462)', () => {
    const progress = finished('soothed');
    progress.nextYear();
    progress.learn(['untie']);
    for (const species of ['hanobu', 'oboroga', 'madeka'] as const)
      progress.record({ species, ...BOND });
    for (const beat of YEAR_5_BEATS.slice(0, YEAR_5_BEATS.indexOf('y5ExamBegun')))
      progress.live(beat);
    progress.endClimax('year5', 'soothed');
    expect(stepOf(progress)).toBe('y5Exam');
    expect(crowdIn('outdoor', progress)?.apart?.map(({ kind }) => kind)).toEqual(['tsuzumo']);
    progress.live('y5ExamBegun');
    // It walks behind the shiki, no longer among those who stand still.
    progress.live('y5Unbound');
    expect(stepOf(progress)).toBe('y5Home');
    expect(crowdIn('outdoor', progress)).toBeNull();
    expect(companionOf(progress)?.npc).toBe('lostOne');
    progress.live('y5ExamPassed');
    expect(sceneIn('hall', progress)?.act).toBe('kikuCounts');
    progress.live('y5Counted');
    // Nothing plays as one comes in: the player goes to the door.
    expect(sceneIn('hall', progress, 'enter')).toBeNull();
    expect(SCENES.filter(({ endsYear }) => endsYear === 'year5')).toMatchObject([
      { zone: 'hall', act: 'shikiLies', beat: 'y5Tomorrow' },
    ]);
    const shiki = progress.shiki;
    progress.live('y5Tomorrow');
    progress.nextYear();
    const next = reload(progress);
    expect(stepOf(next)).toBe('y6Quay');
    // It is never taken from the player (GAME_DESIGN.md §5.4).
    expect(next.shiki).toBe(shiki);
  });
});
