import type { StoryEnding } from '../src/core/combat/model';
import type { TrackId } from './music/tracks';
import type { DialogueId } from './dialogues';
import type { HouseId } from './houses';
import { LAST_CALL } from './lastCall';

/** What of the player's guardian is told at the end: let go in year 6, or bound again. */
type OfHim = Readonly<Record<StoryEnding, Readonly<Record<HouseId, DialogueId>>>>;

/** Musubi, the last of it (docs/year-7.md, step 12): to light, the rope comes undone. In tiles, px and ms. */
export const FREED = {
  npc: LAST_CALL.npc,
  lies: LAST_CALL.lies,
  waitMs: 1200,
  silenceMs: 2600,
  /** The eye, under her, to see over the words. */
  down: LAST_CALL.down,
  /** Once she stands, the whole of her and the moon; then the sky they leave by. */
  stands: { down: 0.2, ms: 1400 },
  sky: { up: 4, ms: 4200 },
  /** The knot, from the middle of her picture, in px: on her front paws. */
  knot: { x: 6, y: 62 },
  /** A loop for each of them: what one hears as it goes. The last is on the side of the shut eye. */
  voices: [
    'y7VoiceLaughs',
    'y7VoiceFox',
    'y7VoiceSoup',
    'y7VoiceWater',
    'y7VoiceBamboo',
    'y7VoiceLast',
  ],
  falls: 'y7RopeFalls',
  /** Of her little one: where he lies, or that he has blinked. */
  him: {
    soothed: {
      ardemont: 'y7FoxInTheGrass',
      sagemer: 'y7KappaInTheGrass',
      sylvegarde: 'y7BambooInTheGrass',
    },
    repelled: {
      ardemont: 'y7FoxBlinks',
      sagemer: 'y7KappaBlinks',
      sylvegarde: 'y7BambooBlinks',
    },
  },
  /** Asked only of the one who died free. */
  where: 'y7WhereHeLies',
  asks: 'y7WillYouComeBack',
  bows: 'y7SheBows',
  bow: { px: 8, ms: 900 },
  plays: 'released',
  /** Up she goes, and the moon after her, into the sky where it belongs: how far, in px. */
  leap: { px: 620, ms: 5200, moonMs: 7600, ground: { shake: 0.006, ms: 900 } },
  goes: 'y7MoonGoes',
  sleeps: 'y7ShikiSleeps',
} as const satisfies {
  readonly voices: readonly DialogueId[];
  readonly him: OfHim;
  readonly plays: TrackId;
  readonly [key: string]: unknown;
};

/** To dark: the rope goes round the player's own wrist, and the other end to her. */
export const STAYED = {
  npc: LAST_CALL.npc,
  lies: LAST_CALL.lies,
  waitMs: 1200,
  silenceMs: 2400,
  down: LAST_CALL.down,
  /** The player's wrist, from the middle of their sprite, in px. */
  wrist: { x: 0, y: 2 },
  says: ['y7OtherEnd', 'y7SomeoneStays', 'y7ForLong'],
  plays: 'stayed',
  sleeps: 'y7SheSleepsFirst',
  /** Of her little one: the place he held, or the rope he lets go of. */
  him: {
    soothed: {
      ardemont: 'y7FoxPlace',
      sagemer: 'y7KappaPlace',
      sylvegarde: 'y7BambooPlace',
    },
    repelled: {
      ardemont: 'y7FoxLetsGo',
      sagemer: 'y7KappaLetsGo',
      sylvegarde: 'y7BambooLetsGo',
    },
  },
  /** The shiki could leave: three steps away, a look back, and it lies down. */
  shiki: { steps: 3, speed: 1.6, free: 'y7ShikiFree', back: 'y7ShikiStays' },
} as const satisfies {
  readonly says: readonly DialogueId[];
  readonly him: OfHim;
  readonly plays: TrackId;
  readonly [key: string]: unknown;
};
