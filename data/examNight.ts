import type { ActId } from './acts';
import type { SheetKey } from './characters';
import type { DialogueId } from './dialogues';
import type { ZoneKey } from './maps/zones';
import type { BeatId } from './story';

/** One of the five who hide so as not to leave. */
interface Little {
  readonly npc: string;
  readonly sheet: SheetKey;
  readonly beat: BeatId;
  readonly zone: ZoneKey;
  /** Where Akari must burn, an area of the `story` layer. */
  readonly area: string;
  /** Where they come out, in tiles. */
  readonly at: { readonly x: number; readonly y: number };
  readonly found: DialogueId;
  readonly comes: ActId;
}

/** The exam of year 6 (docs/year-6.md, step 12): find them, lead them across, count them. */
export const LITTLE_ONES = [
  {
    npc: 'little1',
    sheet: 'kidRose',
    beat: 'y6FoundGarden',
    zone: 'outdoor',
    area: 'hide-garden',
    at: { x: 23, y: 20 },
    found: 'y6LittleGarden',
    comes: 'littleGarden',
  },
  {
    npc: 'little2',
    sheet: 'kidBlue',
    beat: 'y6FoundDorm',
    zone: 'house',
    area: 'hide-dorm',
    at: { x: 14, y: 8 },
    found: 'y6LittleDorm',
    comes: 'littleDorm',
  },
  {
    npc: 'little3',
    sheet: 'kidBlue',
    beat: 'y6FoundClass',
    zone: 'classroom',
    area: 'hide-class',
    at: { x: 14, y: 8 },
    found: 'y6LittleClass',
    comes: 'littleClass',
  },
  {
    npc: 'little4',
    sheet: 'kidRose',
    beat: 'y6FoundShrine',
    zone: 'shrine',
    area: 'hide-shrine',
    at: { x: 20, y: 3 },
    found: 'y6LittleShrine',
    comes: 'littleShrine',
  },
  {
    npc: 'little5',
    sheet: 'kidBlue',
    beat: 'y6FoundWoods',
    zone: 'woods',
    area: 'hide-woods',
    at: { x: 25, y: 23 },
    found: 'y6LittleWoods',
    comes: 'littleWoods',
  },
] as const satisfies readonly Little[];

/** They come out of the dark, slowly. */
export const COMES_OUT = { waitMs: 500, ms: 900, thenMs: 400 } as const;

/** In Asanagi, by the fires: a name after the other, out loud. */
export const COUNTING = {
  /** Where the camera looks, clear of the dialogue. */
  look: { x: 21, y: 17.5 },
  panMs: 1400,
  waitMs: 700,
  /** The last three step forward as the player says their number. */
  turns: [
    { npc: 'little3', says: 'y6Count23' },
    { npc: 'little4', says: 'y6Count24' },
    { npc: 'little5', says: 'y6Count25' },
  ],
  before: 'y6CountUpTo',
  speed: 2.2,
  /** The one who is not there: said all the same, and nobody answers. */
  sora: 'y6CountSora',
  hushMs: 700,
  silenceMs: 4200,
  passed: ['y6CountPassed', 'y6TokiBowls', 'y6TokiEats'],
  /** Then the player looks behind them. */
  looksMs: 1500,
  missing: 'y6NotInLine',
} as const satisfies {
  readonly turns: readonly { readonly npc: string; readonly says: DialogueId }[];
  readonly passed: readonly DialogueId[];
  readonly [key: string]: unknown;
};
