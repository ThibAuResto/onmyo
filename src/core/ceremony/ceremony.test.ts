import { describe, expect, it } from 'vitest';
import { Ceremony, readPaper, rivalHouse, type Answer, attendantsAfter } from './ceremony';

type House = 'red' | 'blue' | 'green';
const HOUSES: readonly House[] = ['red', 'blue', 'green'];

/** One answer per house for act `act`, each with its own verse. */
const answerOf = (act: number, house: House): Answer<House> => ({
  house,
  verse: `verse.${act}.${house}`,
});

/** Every way to answer three acts: 27 of them. */
const everyRun: House[][] = HOUSES.flatMap((a) =>
  HOUSES.flatMap((b) => HOUSES.map((c) => [a, b, c])),
);

describe('readPaper', () => {
  it('covers the 27 ways to answer three acts', () => {
    expect(everyRun).toHaveLength(27);
  });

  it.each(everyRun)('%s, %s, %s: names the house with the most points', (...run: House[]) => {
    const paper = readPaper(run.map((house, act) => answerOf(act, house)));
    const points = (house: House): number => run.filter((h) => h === house).length;
    const best = Math.max(...HOUSES.map(points));

    if (best === 1) {
      // 1-1-1: the third act decides, and the paper says the path is shared.
      expect(paper).toEqual({ house: run[2], verse: null, shared: true });
    } else {
      const house = HOUSES.find((h) => points(h) === best);
      // The verse recalls the last act that gave that house its point.
      const lastAct = run.lastIndexOf(house as House);
      expect(paper).toEqual({ house, verse: `verse.${lastAct}.${house}`, shared: false });
    }
  });

  it('needs at least one answer', () => {
    expect(() => readPaper([])).toThrow();
  });
});

describe('rivalHouse', () => {
  const typeOf: Record<House, string> = { red: 'fire', blue: 'water', green: 'forest' };
  const chart = { fire: ['forest', 'rock'], water: ['fire', 'wind'], forest: ['water', 'wind'] };

  it("goes to the house of the type the player's shiki beats", () => {
    expect(rivalHouse('red', typeOf, chart)).toBe('green');
    expect(rivalHouse('blue', typeOf, chart)).toBe('red');
    expect(rivalHouse('green', typeOf, chart)).toBe('blue');
  });

  it('is never the player’s house', () => {
    for (const house of HOUSES) expect(rivalHouse(house, typeOf, chart)).not.toBe(house);
  });

  it('refuses a chart where the player beats no house, or two', () => {
    expect(() => rivalHouse('red', typeOf, { fire: [] })).toThrow();
    expect(() => rivalHouse('red', typeOf, { fire: ['water', 'forest'] })).toThrow();
  });
});

describe('Ceremony', () => {
  const acts = [0, 1, 2].map((act) => HOUSES.map((house) => answerOf(act, house)));
  const answered = (choices: readonly number[]): Ceremony<House> => {
    const ceremony = new Ceremony(acts);
    ceremony.welcomed();
    choices.forEach((choice, act) => ceremony.answer(act, choice));
    return ceremony;
  };

  it('runs its steps in order: welcome, the acts, the paper, the choice, the shiki, the rival', () => {
    const ceremony = new Ceremony(acts);
    expect(ceremony.phase).toBe('welcome');
    ceremony.welcomed();
    expect(ceremony.phase).toBe('acts');
    expect(ceremony.nextAct).toBe(0);
    ceremony.answer(0, 0);
    expect(ceremony.nextAct).toBe(1);
    ceremony.answer(1, 0);
    ceremony.answer(2, 1);
    expect(ceremony.phase).toBe('paper');
    expect(ceremony.nextAct).toBeNull();
    expect(ceremony.paper()).toEqual({ house: 'red', verse: 'verse.1.red', shared: false });
    ceremony.paperRead();
    expect(ceremony.phase).toBe('choosing');
    ceremony.join('green');
    expect(ceremony.phase).toBe('handover');
    expect(ceremony.house).toBe('green');
    ceremony.handedOver();
    expect(ceremony.phase).toBe('rival');
    ceremony.rivalPassed();
    expect(ceremony.phase).toBe('done');
  });

  it('lets the player join any house, whatever the paper says', () => {
    const ceremony = answered([0, 0, 0]);
    expect(ceremony.paper().house).toBe('red');
    ceremony.paperRead();
    ceremony.join('blue');
    expect(ceremony.house).toBe('blue');
  });

  it('gives back the answer picked, so the scene can play it', () => {
    const ceremony = new Ceremony(acts);
    ceremony.welcomed();
    expect(ceremony.answer(0, 2)).toEqual(answerOf(0, 'green'));
  });

  it('takes the acts one after the other, each once', () => {
    const ceremony = new Ceremony(acts);
    expect(() => ceremony.answer(0, 0)).toThrow();
    ceremony.welcomed();
    expect(() => ceremony.answer(1, 0)).toThrow();
    ceremony.answer(0, 0);
    expect(() => ceremony.answer(0, 0)).toThrow();
    expect(() => ceremony.answer(1, 3)).toThrow();
  });

  it('refuses a step out of turn', () => {
    const ceremony = new Ceremony(acts);
    expect(() => ceremony.paper()).toThrow();
    expect(() => ceremony.join('red')).toThrow();
    expect(() => ceremony.handedOver()).toThrow();
    expect(() => answered([0, 0]).paperRead()).toThrow();
  });

  it('needs at least one act, each with an answer', () => {
    expect(() => new Ceremony([])).toThrow();
    expect(() => new Ceremony([[]])).toThrow();
  });
});

describe('attendantsAfter', () => {
  const npcs = [
    { name: 'priest', dialogue: 'priest' },
    { name: 'spirit', dialogue: 'spirit' },
    { name: 'yokai', dialogue: 'meet' },
  ];
  const after = attendantsAfter(npcs, { gone: ['spirit'], says: { priest: 'priestLater' } });

  it('takes those who left off the map, and keeps the others in order (#191)', () => {
    expect(after.map((npc) => npc.name)).toEqual(['priest', 'yokai']);
  });

  it('changes only the dialogue of those who have a new one', () => {
    expect(after.map((npc) => npc.dialogue)).toEqual(['priestLater', 'meet']);
  });
});
