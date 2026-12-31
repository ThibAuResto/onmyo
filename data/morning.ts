import type { SheetKey } from './characters';
import type { DialogueId } from './dialogues';
import type { HouseId } from './houses';
import type { PropKey } from './maps/props';
import { TOMORROW } from './tomorrow';

/**
 * The morning nobody saw him go (docs/year-6.md, step 6): the guardian of the
 * third house, neither the player's nor Ren's, then what the player's shiki has
 * been doing since spring. In tiles and ms.
 */
export const UNSEEN = {
  /** Each as he was found, then what is left where he was; nothing was said, so nothing else is. */
  left: {
    ardemont: { still: 'stillFox', trace: 'traceFox', found: 'y6FoundFox', later: 'y6PlaceFox' },
    sagemer: {
      still: 'stillKappa',
      trace: 'traceKappa',
      found: 'y6FoundKappa',
      later: 'y6PlaceKappa',
    },
    sylvegarde: {
      still: 'stillBamboo',
      trace: 'traceBamboo',
      found: 'y6FoundBamboo',
      later: 'y6PlaceBamboo',
    },
  },
  nameless: 'y6NoName',
  /** The camera goes to him, then to the two who sleep, that far above the player's band. */
  panMs: 1700,
  under: 1.9,
  zoom: 1.5,
  silenceMs: 1500,
  /** The player's shiki goes to Ren's, and lies down: they lie closer than a tile, in px. */
  speed: 1.3,
  closer: 7,
  lies: TOMORROW.lies,
  tells: 'y6PriestTells',
  ren: 'y6RenKnows',
  replies: ['y6RenHeKnew', 'y6RenItShows'],
  last: 'y6TheyStay',
} as const satisfies {
  readonly left: Readonly<
    Record<
      HouseId,
      {
        readonly still: PropKey;
        readonly trace: PropKey;
        readonly found: DialogueId;
        readonly later: DialogueId;
      }
    >
  >;
  readonly lies: Readonly<Record<HouseId, SheetKey>>;
  readonly replies: readonly DialogueId[];
  readonly [key: string]: unknown;
};
