import { describe, expect, it } from 'vitest';
import { sheetsOf, type SheetKey } from '../../data/characters';
import { SPECIES } from '../../data/combat/creatures';
import { DEPARTURE } from '../../data/departure';
import { examRequired } from '../../data/exams';
import { GARDEN } from '../../data/garden';
import { MARCH } from '../../data/march';
import { STORY } from '../../data/story';
import { Progress } from '../progress/installProgress';
import { zoneFiles } from './files';

const progressIn = (year: number): Progress => {
  const progress = new Progress();
  while (progress.year < year) progress.nextYear();
  return progress;
};
const YEARS = Object.keys(STORY).map(Number);

/** Every sheet a school year puts on a map, but for the people of the maps themselves. */
function shownIn(year: number): SheetKey[] {
  const def = STORY[year];
  if (def === undefined) return [];
  const cast = def.cast.flatMap(({ sheet }) =>
    typeof sheet === 'string' ? [sheet] : [sheet.yes, sheet.no],
  );
  const chats = [...def.lines, ...def.scenes].flatMap(({ chat = [] }) => chat);
  const hidden = chats.flatMap(({ replies }) =>
    replies.flatMap(({ casts }) => (casts?.becomes === undefined ? [] : [casts.becomes])),
  );
  const garden = year === 1 ? [] : [...GARDEN.school, ...DEPARTURE.file];
  // The set pieces of the nights of year 2 (src/scenes/acts/).
  const acts: readonly SheetKey[] = year < 2 ? [] : [...MARCH.file.sheets, 'okuro', 'okuroSit'];
  return [
    ...cast,
    ...hidden,
    ...def.companions.flatMap(({ sheet }) =>
      typeof sheet === 'string' ? [sheet] : [sheet.yes, sheet.no],
    ),
    ...garden.map(({ species }) => SPECIES[species].sheet),
    ...acts,
  ];
}

describe('what a zone loads (#349)', () => {
  it.each(YEARS)('has every sheet the story of year %i shows', (year) => {
    expect(sheetsOf(year)).toEqual(expect.arrayContaining(shownIn(year)));
  });

  it.each(YEARS)('has every creature to catch in year %i', (year) => {
    const sheets = examRequired(year).species.map((id) => SPECIES[id].sheet);
    expect(sheetsOf(year)).toEqual(expect.arrayContaining(sheets));
  });

  it('asks for nothing of a later year', () => {
    const urls = zoneFiles('port', progressIn(1)).map((file) => file.url);
    expect(urls).toContain('assets/gen/ground-port.png');
    for (const later of ['mio', 'tadoro', 'okuro', 'autumn']) {
      expect(urls.filter((url) => url.includes(later))).toEqual([]);
    }
  });

  it('asks for the map and the ground of the zone alone', () => {
    const files = zoneFiles('fields', progressIn(2));
    expect(files.filter((file) => file.kind === 'map')).toHaveLength(1);
    expect(files.filter((file) => file.url.includes('ground-')).map((file) => file.key)).toEqual([
      'ground-fields-autumn',
    ]);
  });
});
