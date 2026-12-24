import { ACCENTS, WASHI_COLORS } from '../../../data/ui/washi';

/** The interface's accent, and the colour of the moon drawn on it. */
export interface Accent {
  readonly color: number;
  readonly moon: number;
}

export type Ending = 'light' | 'darkness';

const FIRST_YEAR = 1;
const LAST_YEAR = 7;

/**
 * The accent for a school year, or for an ending (GAME_DESIGN.md §9.1): it goes
 * from vermilion in year 1 to dark red in year 7, in even steps.
 */
export function accentOf(year: number, ending?: Ending): Accent {
  if (!Number.isInteger(year) || year < FIRST_YEAR || year > LAST_YEAR) {
    throw new RangeError(`No school year ${year}`);
  }
  if (ending === 'light') return { color: ACCENTS.light, moon: WASHI_COLORS.ink };
  if (ending === 'darkness') return { color: ACCENTS.darkness, moon: WASHI_COLORS.paper };
  const share = (year - FIRST_YEAR) / (LAST_YEAR - FIRST_YEAR);
  return { color: mix(ACCENTS.firstYear, ACCENTS.lastYear, share), moon: WASHI_COLORS.paper };
}

/** A colour `share` of the way from `from` to `to`, channel by channel. */
function mix(from: number, to: number, share: number): number {
  let color = 0;
  for (const shift of [16, 8, 0]) {
    const a = (from >> shift) & 0xff;
    const b = (to >> shift) & 0xff;
    color |= Math.round(a + (b - a) * share) << shift;
  }
  return color;
}
