import { examRequired, EXAMS } from '../../data/exams';
import { describe, expect, it } from 'vitest';
import { DIALOGUES, type DialogueDef } from '../../data/dialogues';
import { LINES, SCENES } from '../../data/story';
import { CAPTURE_RULES } from '../../data/combat/capture';
import { DEPARTURE } from '../../data/departure';
import { duelOf } from '../../data/duels';
import { lessonOf } from '../../data/lessons';
import { year2, YEAR_2, YEAR_2_BEATS } from '../../data/year2';
import type { StoryEnding } from '../core/combat/model';
import { Progress } from '../progress/installProgress';
import { parseGameSave, snapshotGame } from '../save/gameSave';
import {
  castIn,
  companionOf,
  decorIn,
  gardenNow,
  heldBack,
  lineOf,
  objectiveOf,
  sceneIn,
  seasonNow,
  stepOf,
  storyDuelOf,
  tellingOf,
  toldNow,
  tracesIn,
} from './storyNow';
import { layZone } from './layZone';
import { yearRecap } from './yearRecap';

/** What a capture leaves behind: any will do. */
const BOND = { method: 'tame', morale: 0, loyalty: 1, mayTurnDark: false } as const;

/** Year 1 behind, off the boat again. */
function secondYear(ending: StoryEnding | null = 'soothed'): Progress {
  const progress = new Progress();
  progress.join('ardemont');
  progress.learn(['tame', 'bind']);
  if (ending !== null) progress.endClimax('year1', ending);
  progress.nextYear();
  return progress;
}

/** Up to the nights with Ren: everything before lived, the lesson taken, one of the fields caught. */
function nights(progress: Progress): Progress {
  progress.learn(['heal', 'reveal']);
  progress.record({ species: 'teruga', ...BOND });
  for (const beat of YEAR_2_BEATS.slice(0, YEAR_2_BEATS.indexOf('y2NightAgreed') + 1)) {
    progress.live(beat);
  }
  return progress;
}

const PLACES = new Map(
  [
    'mio-pier',
    'quay-rival',
    'yuki-screen',
    'house-mio',
    'hall-mio',
    'garden-kiku',
    'garden-sensei',
    'garden-patient',
    'path-mio',
    'path-hayute',
    'hall-hayute',
    'feast-mio',
    'feast-hayute',
    'feast-sensei',
    'feast-rival',
    'gate-keeper',
    'gate-mio',
    'gate-nao',
    'field-rival',
    'hearth-wolf',
    'hearth-rest',
    'party-ume',
    'party-kiku',
    'party-yuki',
    'party-sora',
    'party-rival',
  ].map((name, i) => [name, { x: i, y: 0, width: 1, height: 1 }]),
);

describe('year 2, back to school (docs/year-2.md)', () => {
  it('goes from the pier to the first night, in order', () => {
    const progress = secondYear();
    const seen = [stepOf(progress)];
    for (const beat of [
      'y2MetMio',
      'y2RenQuay',
      'y2MioGuided',
      'y2SeenTomo',
      'y2SeenNao',
      'y2SeenYuki',
      'y2MioJoined',
      'y2Settled',
    ] as const) {
      progress.live(beat);
      const step = stepOf(progress);
      if (step !== seen.at(-1)) seen.push(step);
    }
    expect(seen).toEqual(YEAR_2.map((step) => step.id).slice(0, seen.length));
    expect(seen.at(-1)).toBe('y2Lesson');
    progress.learn(['heal', 'reveal']);
    expect(stepOf(progress)).toBe('y2Reveal');
    progress.live('y2Traces');
    expect(stepOf(progress)).toBe('y2Catch');
    progress.record({ species: 'iwabe', ...BOND });
    expect(stepOf(progress)).toBe('y2Catch');
    progress.record({ species: 'teruga', ...BOND });
    expect(stepOf(progress)).toBe('y2Advice');
    progress.live('y2MioTame');
    expect(stepOf(progress)).toBe('y2Eve');
    progress.live('y2Moonrise');
    expect(stepOf(progress)).toBe('y2Feast');
    for (const beat of ['y2FeastUme', 'y2FeastNao', 'y2FeastMio'] as const) progress.live(beat);
    expect(stepOf(progress)).toBe('y2Departure');
    expect(sceneIn('outdoor', progress)?.act).toBe('departure');
    progress.live('y2Departed');
    expect(stepOf(progress)).toBe('y2Morning');
    progress.live('y2Counted');
    expect(stepOf(progress)).toBe('y2Dusk');
    progress.live('y2NightFell');
    expect(stepOf(progress)).toBe('y2Vigil');
    // Mio first, then the prints: Reveal shows the way out of the garden.
    expect(sceneIn('outdoor', progress)?.beat).toBe('y2Promise');
    expect(tracesIn('outdoor', progress).map((t) => t.name)).toContain('departure');
    progress.live('y2Promise');
    progress.live('y2Prints');
    expect(stepOf(progress)).toBe('y2Track');
    // They lead to Ren, who only waits for a duel.
    expect(tracesIn('fields', progress).map((t) => t.foot)).toContain('geta');
    expect(castIn('fields', [], PLACES, progress).map((npc) => npc.name)).toEqual(['rival']);
    expect(storyDuelOf(duelOf('fields', 'rival', 2), progress)?.beat).toBe('y2RenFaced');
    progress.live('y2RenFaced');
    expect(stepOf(progress)).toBe('y2Pact');
  });

  const TRAIL = [
    ['outdoor', 'y2ClueGate', 'gate'],
    ['fields', 'y2ClueFields', 'fields'],
    ['oldPath', 'y2CluePath', 'fall'],
  ] as const;

  it('searches three places one after the other, with Ren behind, and he remembers the answers (#300, #340)', () => {
    const progress = nights(secondYear());
    for (const [i, [zone, beat, trace]] of TRAIL.entries()) {
      expect(stepOf(progress)).toBe('y2Inquiry');
      expect(companionOf(progress)?.npc).toBe('rival');
      expect(objectiveOf(progress)).toMatchObject({
        key: `objective.${beat}`,
        params: { found: i, total: 3 },
      });
      // No further until this place is read, and never held from going back.
      const next = TRAIL[i + 1]?.[0];
      const before = TRAIL[i - 1]?.[0];
      if (next !== undefined) expect(heldBack(zone, next, progress)).not.toBeNull();
      if (before !== undefined) expect(heldBack(zone, before, progress)).toBeNull();
      const scene = sceneIn(zone, progress, 'reveal');
      expect(scene).toMatchObject({ beat, revealed: trace });
      // Any answer goes, and is kept.
      expect(scene?.chat?.[0]?.replies.every((r) => r.beat !== undefined)).toBe(true);
      progress.live(beat);
      if (next !== undefined) expect(heldBack(zone, next, progress)).toBeNull();
    }
    expect(stepOf(progress)).toBe('y2Report');
    const sums = () => toldNow(sceneIn('house', progress)?.dialogue ?? 'nao', progress);
    expect(sums()).toBe('y2SumOther');
    progress.live('y2SaidThief');
    expect(sums()).toBe('y2SumThief');
    progress.live('y2Reported');
    expect(stepOf(progress)).toBe('y2Moon');
  });

  it('lets a save made out of order finish, from any of the three places (#340)', () => {
    const beats = TRAIL.map(([, beat]) => beat);
    for (let found = 0; found < 2 ** beats.length; found++) {
      for (let at = 0; at < TRAIL.length; at++) {
        const progress = nights(secondYear());
        beats.filter((_, i) => found & (1 << i)).forEach((beat) => progress.live(beat));
        let here = at;
        for (let moves = 0; stepOf(progress) === 'y2Inquiry'; moves++) {
          expect(moves).toBeLessThan(12);
          const key = objectiveOf(progress)?.key;
          const goal = beats.findIndex((beat) => key === `objective.${beat}`);
          const [zone] = TRAIL[here] ?? ['outdoor'];
          if (goal === here) progress.live(beats[here] ?? 'y2ClueGate');
          else {
            const to = here + Math.sign(goal - here);
            expect(heldBack(zone, TRAIL[to]?.[0] ?? '', progress)).toBeNull();
            here = to;
          }
        }
      }
    }
  });

  it('follows the file up to the wolf, and lives the night as it ends (#302)', () => {
    for (const ending of ['soothed', 'repelled'] as const) {
      const progress = nights(secondYear(ending === 'soothed' ? 'repelled' : 'soothed'));
      for (const beat of ['y2ClueGate', 'y2ClueFields', 'y2CluePath', 'y2Reported'] as const)
        progress.live(beat);
      expect(stepOf(progress)).toBe('y2Moon');
      progress.live('y2FullMoon');
      expect(stepOf(progress)).toBe('y2March');
      expect(companionOf(progress)?.npc).toBe('rival');
      expect(sceneIn('outdoor', progress, 'enter')?.act).toBe('filePasses');
      // The stumble: two answers, nothing kept of them, and one goes on either way.
      const stumble = sceneIn('oldPath', progress, 'step');
      expect(stumble).toMatchObject({ beat: 'y2Stumbled', before: 'wolfComes' });
      const replies = stumble?.chat?.[0]?.replies ?? [];
      expect(replies.map((r) => r.act)).toEqual(['wolfSits', 'wolfLeaps']);
      expect(replies.some((r) => r.beat !== undefined)).toBe(false);
      expect(gardenNow(progress).students).toBe('away');
      progress.live('y2WolfRose');
      expect(stepOf(progress)).toBe('y2Wolf');
      const there = () => castIn('hearth', [], PLACES, progress).map((npc) => npc.name);
      const sleepers = () =>
        decorIn('hearth', progress).filter(([prop]) => prop.startsWith('asleep')).length;
      expect(there()).toEqual(['okuro']);
      expect(sleepers()).toBeGreaterThan(0);
      progress.endClimax('year2', ending);
      expect(stepOf(progress)).toBe('y2Stone');
      // Year 1's ending no longer has a say.
      expect(there()).toEqual(ending === 'soothed' ? ['okuroRests'] : []);
      expect(sleepers() > 0).toBe(ending === 'soothed');
      // Arawa draws the ink out of the stone (#303).
      expect(tracesIn('hearth', progress).filter((t) => t.name === 'stone')).toHaveLength(6);
      expect(sceneIn('hearth', progress, 'reveal')?.beat).toBe('y2StoneRead');
      progress.live('y2StoneRead');
      expect(stepOf(progress)).toBe('y2Watch');
      progress.live('y2Dawn');
      expect(stepOf(progress)).toBe('y2Return');
      // Soothed, the students' creatures come home by themselves: not there before they do.
      expect(gardenNow(progress).students).toBe(ending === 'soothed' ? 'away' : undefined);
      progress.live('y2FileBack');
      expect(gardenNow(progress).students).toBeUndefined();
      const told = ending === 'soothed' ? 'Soothed' : 'Repelled';
      for (const [zone, npc, words, beat] of [
        ['outdoor', 'mio', `y2MioAgain${told}`, 'y2MioAgain'],
        ['outdoor', 'rival', `y2RenAgain${told}`, 'y2RenAgain'],
        ['classroom', 'yuki', 'y2YukiCopies', 'y2YukiThree'],
      ] as const) {
        expect(lineOf(zone, npc, progress)).toBe(words);
        expect(tellingOf(zone, npc, progress)?.beat).toBe(beat);
        progress.live(beat);
      }
      expect(lineOf('outdoor', 'sensei', progress)).toBe(`y2SenseiClosed${told}`);
      expect(lineOf('outdoor', 'keeper', progress)).toBe(`y2Tomo${told}`);
      // The creatures still missing, then the exam: Kiku's half, and Sensei Hoshi's (#304).
      const missing = examRequired(2).species.filter(
        (id) => !progress.bonds.some((bond) => bond.species === id),
      );
      if (missing.length > 0) expect(stepOf(progress)).toBe('y2Species');
      for (const species of missing)
        progress.record({ species, method: 'tame', morale: 0, loyalty: 1, mayTurnDark: false });
      expect(stepOf(progress)).toBe('y2Exam');
      expect(sceneIn('outdoor', progress)?.enters?.npc).toBe('kiku');
      progress.live('y2KikuCame');
      expect(tellingOf('outdoor', 'kiku', progress)?.chat?.[0]?.replies[0]?.beat).toBe(
        'y2ExamBegun',
      );
      expect(tellingOf('outdoor', 'sensei', progress)).not.toBeNull();
      progress.live('y2ExamBegun');
      expect(stepOf(progress)).toBe('y2Seek');
      const names = new Set(tracesIn('outdoor', progress).map((t) => t.name));
      expect(names).toEqual(new Set(['trail', 'hidden']));
      expect(sceneIn('outdoor', progress, 'reveal')).toMatchObject({
        revealed: 'hidden',
        bolts: { npc: 'hidden' },
      });
      progress.live('y2ExamFound');
      expect(stepOf(progress)).toBe(EXAMS.year2.step);
      progress.live(EXAMS.year2.beat);
      // The first snow (#305): Ren invites, his guardian looks, and the mist ends the year.
      expect(stepOf(progress)).toBe('y2Snow');
      expect(seasonNow(progress)).toBe('firstSnow');
      expect(sceneIn('outdoor', progress, 'enter')?.enters?.npc).toBe('rival');
      progress.live('y2FirstSnow');
      expect(companionOf(progress)?.npc).toBe('rival');
      expect(sceneIn('shrine', progress, 'step')?.act).toBe('guardian');
      progress.live('y2ThreeRounds');
      expect(sceneIn('outdoor', progress, 'enter')?.beat).toBe('y2MistSeen');
      progress.live('y2MistSeen');
      expect(sceneIn('outdoor', progress, 'step')?.endsYear).toBe('year2');
      // Nothing says how it was all done: no word of the hidden morale.
      expect(
        yearRecap(progress)
          .map((line) => line.key)
          .join(),
      ).not.toMatch(/morale/i);
      progress.nextYear();
      expect(stepOf(progress)).toBe('y3Quay');
      expect(seasonNow(progress)).toBe('summer');
    }
  });

  it('has those the moment brings say its words, not their usual ones', () => {
    const feast = secondYear();
    feast.learn(['heal', 'reveal']);
    feast.record({ species: 'teruga', ...BOND });
    for (const beat of YEAR_2_BEATS.slice(0, YEAR_2_BEATS.indexOf('y2Moonrise') + 1))
      feast.live(beat);
    expect(stepOf(feast)).toBe('y2Feast');
    expect(['sensei', 'rival', 'keeper'].map((npc) => lineOf('outdoor', npc, feast))).toEqual([
      'y2FeastSensei',
      'y2FeastRen',
      'y2FeastTomo',
    ]);
    // Elsewhere, whoever has nothing new says what they always do.
    expect(lineOf('shrine', 'priest', feast)).toBe('y2Priest');
  });

  it('keeps everyone true to the moment once a scene has moved it on', () => {
    const progress = secondYear();
    progress.learn(['heal', 'reveal']);
    progress.record({ species: 'teruga', ...BOND });
    for (const beat of YEAR_2_BEATS.slice(0, YEAR_2_BEATS.indexOf('y2MioTame') + 1))
      progress.live(beat);
    // Advised a moment ago, she no longer waits to dare; her lesson past, nobody announces it.
    expect(stepOf(progress)).toBe('y2Eve');
    expect(lineOf('fields', 'mio', progress)).toBe('y2MioTameDone');
    expect(lineOf('fields', 'mioHayute', progress)).toBe('y2MioHayuteBound');
    expect(lineOf('outdoor', 'sensei', progress)).not.toBe('y2SenseiFirst');
  });

  it('shuts the old path below the hearth while the trunk lies across it', () => {
    const progress = nights(secondYear());
    expect(stepOf(progress)).toBe('y2Inquiry');
    const { blocks } = layZone('oldPath', progress);
    const seen = new Set<string>();
    const next = [{ x: 27, y: 29 }];
    for (let at = next.pop(); at !== undefined; at = next.pop()) {
      const { x, y } = at;
      if (blocks(x, y) || seen.has(`${x},${y}`)) continue;
      seen.add(`${x},${y}`);
      next.push({ x: x + 1, y }, { x: x - 1, y }, { x, y: y + 1 }, { x, y: y - 1 });
    }
    expect(seen.has('13,5')).toBe(true);
    expect(seen.has('13,0')).toBe(false);
  });

  it('clears Tomo and Sora of what Nao and Yuki noticed by day', () => {
    const progress = nights(secondYear());
    expect(tellingOf('outdoor', 'keeper', progress)?.beat).toBe('y2TomoCleared');
    expect(tellingOf('hall', 'sora', progress)?.beat).toBe('y2SoraCleared');
  });

  it('echoes the end of year 1 on the old path, or not at all if the save has none', () => {
    const echo = (ending: StoryEnding | null) => {
      const progress = nights(secondYear(ending));
      const scene = sceneIn('oldPath', progress, 'step');
      return scene === null ? null : toldNow(scene.dialogue, progress);
    };
    expect(echo('soothed')).toBe('y2EchoSoothed');
    expect(echo('repelled')).toBe('y2EchoRepelled');
    expect(echo(null)).toBeNull();
  });

  it("leaves every creature of the player's where it was, the night of the moon (#298)", () => {
    const progress = secondYear();
    for (let i = 0; i < 6; i++) progress.record({ species: 'hayute', ...BOND });
    const before = { bonds: [...progress.bonds], team: [...progress.team] };
    progress.live('y2Departed');
    expect({ bonds: progress.bonds, team: progress.team }).toEqual(before);
    // The file is the students' own, and only some of them get through.
    expect(DEPARTURE.passing).toBeLessThan(DEPARTURE.file.length);
  });

  it("keeps the player's advice on Mio's Hayute: in her sleeve, or three steps behind (#297)", () => {
    const hall = (advice: 'y2MioTame' | 'y2MioBind') => {
      const progress = secondYear();
      for (const beat of YEAR_2_BEATS)
        if (YEAR_2_BEATS.indexOf(beat) < YEAR_2_BEATS.indexOf('y2MioTame')) progress.live(beat);
      progress.learn(['heal', 'reveal']);
      progress.record({ species: 'teruga', ...BOND });
      progress.live(advice);
      return castIn('hall', [], PLACES, progress).map(({ name, sheet, dialogue }) => [
        name,
        sheet,
        dialogue,
      ]);
    };
    expect(hall('y2MioTame')).toEqual([['mio', 'mioSleeve', 'y2MioTamed']]);
    expect(hall('y2MioBind')).toEqual([
      ['mio', 'mio', 'y2MioBound'],
      ['mioHayute', 'hayute', 'y2MioHayute'],
    ]);
  });

  it('weighs a little on the morale, far less than a capture', () => {
    const replies = year2.lines.flatMap((line) => line.chat ?? []).flatMap((c) => c.replies);
    const advice = replies.filter((r) => r.casts !== undefined);
    expect(advice.map((r) => Math.sign(r.morale ?? 0))).toEqual([1, -1]);
    for (const { morale = 0 } of advice)
      expect(Math.abs(morale)).toBeLessThan(CAPTURE_RULES.outcome.tame.morale);
  });

  it('has Kiku teach in the walled garden, where Arawa shows prints, and nowhere before', () => {
    const progress = secondYear();
    expect(tracesIn('outdoor', progress)).toEqual([]);
    for (const { id } of YEAR_2.slice(0, 4)) expect(id).not.toBe('y2Lesson');
    for (const beat of YEAR_2_BEATS) if (beat !== 'y2Traces') progress.live(beat);
    expect(stepOf(progress)).toBe('y2Lesson');
    const kiku = { ...castIn('outdoor', [], PLACES, progress).find((npc) => npc.name === 'kiku') };
    expect(lessonOf('outdoor', kiku.name ?? '', 2, 'y2Lesson')).toBe('careYear2');
    // Nothing she says stands in the way of her lesson.
    expect(tellingOf('outdoor', 'kiku', progress)).toBeNull();
    expect(tracesIn('outdoor', progress).length).toBeGreaterThan(0);
  });

  it('has Mio walk with the player from the pier to the lanterns only, through a save too', () => {
    const progress = secondYear();
    expect(companionOf(progress)).toBeNull();
    progress.live('y2MetMio');
    expect(companionOf(progress)?.npc).toBe('mio');
    const saved = snapshotGame(progress, { zone: 'port', spawn: 'pier' }, new Date());
    const back = Progress.restore(parseGameSave(JSON.parse(JSON.stringify(saved))));
    expect(companionOf(back)?.npc).toBe('mio');
    progress.live('y2MioGuided');
    expect(companionOf(progress)).toBeNull();
  });

  it('has a reply to every answer, and talk never moves the morale', () => {
    const chats = [...SCENES, ...LINES].flatMap((told) => told.chat ?? []);
    expect(chats.length).toBeGreaterThan(0);
    for (const { ask, replies } of chats) {
      const asked: DialogueDef = DIALOGUES[ask];
      expect(asked.choices, ask).toHaveLength(replies.length);
      // What she does of an advice weighs a little (#297); talk never does.
      for (const reply of replies)
        if (reply.casts === undefined) expect(Object.keys(reply)).not.toContain('morale');
    }
  });

  it('puts Ren off the quay once he has dodged the duel', () => {
    const progress = secondYear();
    progress.live('y2MetMio');
    const onTheQuay = (): boolean =>
      castIn('port', [], PLACES, progress).some((npc) => npc.name === 'rival');
    expect(onTheQuay()).toBe(true);
    progress.live('y2RenQuay');
    expect(onTheQuay()).toBe(false);
  });

  it('tells each friend’s news once, then their usual autumn line', () => {
    const progress = secondYear();
    progress.live('y2MetMio');
    progress.live('y2MioGuided');
    const telling = tellingOf('house', 'nao', progress);
    expect(telling?.dialogue).toBe('y2NaoBack');
    if (telling?.beat !== undefined) progress.live(telling.beat);
    expect(lineOf('house', 'nao', progress)).toBe('y2Nao');
  });

  it('puts the founder’s screen in the hall in year 2 only', () => {
    const shown = (progress: Progress): boolean =>
      decorIn('hall', progress).some(([name]) => name === 'founderScreen');
    expect(shown(new Progress())).toBe(false);
    expect(shown(secondYear())).toBe(true);
  });

  it('brings Mio into the dormitory the first night, there from then on', () => {
    const progress = secondYear();
    for (const beat of [
      'y2MetMio',
      'y2MioGuided',
      'y2SeenNao',
      'y2SeenYuki',
      'y2SeenTomo',
    ] as const)
      progress.live(beat);
    expect(sceneIn('house', progress)?.enters?.npc).toBe('mio');
    expect(castIn('house', [], PLACES, progress)).toEqual([]);
    progress.live('y2MioJoined');
    expect(castIn('house', [], PLACES, progress).map((npc) => npc.name)).toEqual(['mio']);
    expect(gardenNow(progress).mood).toBe('uneasy');
  });
});
