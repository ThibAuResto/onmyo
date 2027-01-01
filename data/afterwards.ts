import type { DialogueId } from './dialogues';

/** On the beach, the morning after (docs/year-7.md, step 13). In tiles and ms. */
export const AFTERWARDS = {
  panMs: 1100,
  /** Whoever is named is looked at from this far under them, over the words. */
  down: 1.6,
  /** The roll, in order: who is looked at, what is said, and the silence after it. */
  roll: [
    { npc: 'kiku', says: 'y7RollOpens' },
    { npc: 'mio', says: 'y7RollMio' },
    { npc: 'yuki', says: 'y7RollYuki' },
    { npc: 'keeper', says: 'y7RollTomo' },
    { npc: 'little3', says: 'y7RollLittle' },
    { npc: 'sora', says: 'y7RollSoraSits' },
    { npc: 'sora', says: 'y7RollSora' },
    { npc: 'kiku', says: 'y7RollDirector', silenceMs: 1600 },
    { npc: 'director', says: 'y7RollSilence', silenceMs: 1200 },
    { npc: 'sensei', says: 'y7RollHoshi' },
    { npc: 'kiku', says: 'y7RollYou' },
  ] as readonly { npc: string; says: DialogueId; silenceMs?: number }[],
  /** He steps down into the boat, turns, and it goes. */
  boat: {
    path: [
      { x: 35, y: 20 },
      { x: 37, y: 20 },
    ],
    speed: 2,
    /** Sat in it: what the side hides of him, in px. */
    seated: { crop: 16, down: 4 },
    jokeMs: 900,
    joke: 'y7NotTomorrow',
    laughs: 'y7BestJoke',
    /** Out to sea, in px. */
    px: 420,
    ms: 9000,
  },
  /** The last line of the roll, the first of the register. */
  last: {
    npc: 'kiku',
    page: 'y7LastPage',
    name: 'y7LastName',
    silenceMs: 2800,
    shuts: 'y7NotTicked',
  },
} as const;
