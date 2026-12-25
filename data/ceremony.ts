import type { Answer } from '../src/core/ceremony/ceremony';
import type { DialogueDef, DialogueId } from './dialogues';
import type { HouseId } from './houses';
import { RIVAL, type SheetKey } from './characters';
import type { ZoneKey } from './maps/zones';

/** One act on the path (docs/ceremony.md): its dialogue, and the house of each of its answers. */
export interface ActDef {
  /** Where it starts: the act's area in the map's `ceremony` layer. */
  readonly area: string;
  /** The situation and its answers; answers in the same order as the dialogue's choices. */
  readonly dialogue: DialogueId;
  readonly answers: readonly Answer<HouseId>[];
  /** What follows the answer, whichever it was. */
  readonly after: DialogueId;
  /** The NPC who stands in the way, if any: they leave once the act is answered. */
  readonly clears?: string;
}

const answer = (act: string, house: HouseId): Answer<HouseId> => ({
  house,
  verse: `ceremony.verse.${act}.${house}`,
});

/**
 * The ceremony of year 1 (docs/ceremony.md, #20): three acts on the shrine's
 * path, the omikuji, then the walk to a guardian. Texts are provisional.
 * Names in Tiled: areas and points in the `ceremony` layer, NPCs in `npcs`.
 */
export const CEREMONY = {
  /** The zone it takes place in; its night is fixed there (data/maps/zones.ts). */
  zone: 'shrine',
  acts: [
    {
      area: 'act-lanterns',
      dialogue: 'actLanterns',
      answers: [
        answer('lanterns', 'ardemont'),
        answer('lanterns', 'sagemer'),
        answer('lanterns', 'sylvegarde'),
      ],
      after: 'actLanternsAfter',
    },
    {
      area: 'act-spirit',
      dialogue: 'actSpirit',
      answers: [
        answer('spirit', 'sagemer'),
        answer('spirit', 'sylvegarde'),
        answer('spirit', 'ardemont'),
      ],
      after: 'actSpiritAfter',
      clears: 'spirit',
    },
    {
      area: 'act-student',
      dialogue: 'actStudent',
      answers: [
        answer('student', 'sylvegarde'),
        answer('student', 'ardemont'),
        answer('student', 'sagemer'),
      ],
      after: 'actStudentAfter',
      clears: 'student',
    },
  ],
  /** The area where the player draws the paper, at the end of the path. */
  omikuji: 'omikuji',
  /** Speaks first (#336). */
  director: { npc: 'director', speech: 'directorSpeech' },
  priest: { npc: 'priest', welcome: 'priestWelcome', advice: 'priestAdvice' },
  /** Each house's guardian NPC and its sheet, and what it says when the player comes to it. */
  guardians: {
    ardemont: {
      npc: 'guardian-ardemont',
      sheet: 'guardianAobi',
      join: 'joinArdemont',
      handover: 'handoverArdemont',
    },
    sagemer: {
      npc: 'guardian-sagemer',
      sheet: 'guardianKawaro',
      join: 'joinSagemer',
      handover: 'handoverSagemer',
    },
    sylvegarde: {
      npc: 'guardian-sylvegarde',
      sheet: 'guardianTakoro',
      join: 'joinSylvegarde',
      handover: 'handoverSylvegarde',
    },
  },
  /** Index of « join » among a guardian's choices; the other is « not yet ». */
  joinChoice: 0,
  /**
   * The rival's montage (docs/ceremony.md, step 7): he walks from the torii to the
   * paper, then to his guardian. Points of the `ceremony` layer; a provisional look.
   */
  rival: {
    sheet: RIVAL.sheet,
    start: 'rival-start',
    paper: 'rival-paper',
    /** Tiles per second: fast, the whole walk in 3 or 4 s. */
    tilesPerSecond: 10,
    pauseMs: 350,
  },
  /** Tints of the provisional sheets: the spirit pale, the other student apart from the player. */
  tints: { spirit: 0xd8f0ff },
  /** Where the cut lands: the dormitory (the `house` zone), the next morning. */
  next: { zone: 'house', spawn: 'entrance', hour: 7 },
  fadeMs: 600,
  /**
   * The shrine's NPCs once the player has a house (#191): who has left, and
   * what those who stay say for the rest of the year.
   */
  afterwards: {
    gone: [
      'director',
      'spirit',
      'student',
      'guardian-ardemont',
      'guardian-sagemer',
      'guardian-sylvegarde',
    ],
    says: { priest: 'priestLater' },
  },
  /** How long a young takes to step out from behind its guardian, in ms. */
  stepOutMs: 450,
} as const satisfies {
  zone: ZoneKey;
  acts: readonly ActDef[];
  omikuji: string;
  director: { npc: string; speech: DialogueId };
  priest: { npc: string; welcome: DialogueId; advice: DialogueId };
  guardians: Record<
    HouseId,
    { npc: string; sheet: SheetKey; join: DialogueId; handover: DialogueId }
  >;
  joinChoice: number;
  rival: {
    sheet: SheetKey;
    start: string;
    paper: string;
    tilesPerSecond: number;
    pauseMs: number;
  };
  tints: Record<string, number>;
  next: { zone: ZoneKey; spawn: string; hour: number };
  fadeMs: number;
  afterwards: { gone: readonly string[]; says: Readonly<Record<string, DialogueId>> };
  stepOutMs: number;
};

/** The omikuji's text: the house it names, then the verse, or the shared-path line. */
export function paperDialogue(house: HouseId, verse: string | null): DialogueDef {
  return {
    speaker: 'ceremony.paperName',
    lines: [`ceremony.paper.${house}`, verse ?? 'ceremony.paper.shared'],
  };
}
