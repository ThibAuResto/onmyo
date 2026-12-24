import { describe, expect, it } from 'vitest';
import { DIALOGUES, type DialogueDef } from '../../data/dialogues';
import { LINES, SCENES } from '../../data/story';
import { lessonOf } from '../../data/lessons';
import { UNEASY_STEPS, YEAR_2, YEAR_2_BEATS } from '../../data/year2';
import { Progress } from '../progress/installProgress';
import { parseGameSave, snapshotGame } from '../save/gameSave';
import {
  castIn,
  companionOf,
  decorIn,
  lineOf,
  sceneIn,
  stepOf,
  tellingOf,
  tracesIn,
} from './storyNow';

/** Year 1 behind, off the boat again. */
function secondYear(): Progress {
  const progress = new Progress();
  progress.join('ardemont');
  progress.learn(['tame', 'bind']);
  progress.endClimax('year1', 'soothed');
  progress.nextYear();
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
    expect(stepOf(progress)).toBe('y2Soon');
  });

  it('has Kiku teach in the walled garden, where Arawa shows prints, and nowhere before', () => {
    const progress = secondYear();
    expect(tracesIn('outdoor', progress)).toEqual([]);
    for (const { id } of YEAR_2.slice(0, 4)) expect(id).not.toBe('y2Lesson');
    for (const beat of YEAR_2_BEATS) if (beat !== 'y2Traces') progress.live(beat);
    expect(stepOf(progress)).toBe('y2Lesson');
    const kiku = { ...castIn('outdoor', [], PLACES, progress).find((npc) => npc.name === 'kiku') };
    expect(lessonOf('outdoor', kiku.name ?? '', 2)).toBe('careYear2');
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

  it('has a reply to every answer, and none moves the morale', () => {
    const chats = [...SCENES, ...LINES].flatMap((told) => told.chat ?? []);
    expect(chats.length).toBeGreaterThan(0);
    for (const { ask, replies } of chats) {
      const asked: DialogueDef = DIALOGUES[ask];
      expect(asked.choices, ask).toHaveLength(replies.length);
      for (const reply of replies) expect(Object.keys(reply)).not.toContain('morale');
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
    expect(UNEASY_STEPS.has('y2FirstNight')).toBe(true);
  });
});
