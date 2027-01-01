import { SHEETS, sheetSize, sheetsOf, type SheetKey } from '../../data/characters';
import { CROWD_SHEET } from '../../data/crowds';
import { ZONES, type ZoneKey } from '../../data/maps/zones';
import { PLAYER_SHEETS } from '../../data/player';
import { groundOf, isDry } from '../../data/seasons';
import { STORY } from '../../data/story';
import { TITLE_FILES, type TitleLook } from '../../data/ui/titleArt';
import type { Progress } from '../progress/installProgress';
import { seasonNow } from './storyNow';

/** A file a scene asks for before it starts, under its cache key. */
export type GameFile =
  | { readonly kind: 'image'; readonly key: string; readonly url: string }
  | { readonly kind: 'map'; readonly key: string; readonly url: string }
  | { readonly kind: 'sheet'; readonly key: string; readonly url: string; readonly size: number };

/** The texture of what stands on the maps, all in one image (`bun run scenery:gen`). */
export const SCENERY = 'scenery';
/** The creatures of the crowds, all in one image (`bun run creatures:gen`). */
export const CROWD = 'crowd';
export const TITLE_ART = 'title-art';

export const mapKey = (zone: ZoneKey): string => `zone-${zone}`;

const sheetFile = (key: SheetKey): GameFile => ({
  kind: 'sheet',
  key,
  url: SHEETS[key],
  size: sheetSize(key),
});

/** How the title looks for the game at hand. */
export const titleLook = (progress: Progress): TitleLook =>
  progress.lastEnd ?? (isDry(seasonNow(progress)) ? 'moonless' : 'first');

export const titleFiles = (progress: Progress): GameFile[] => [
  { kind: 'image', key: TITLE_ART, url: TITLE_FILES[titleLook(progress)] },
  ...(Object.keys(PLAYER_SHEETS) as SheetKey[]).map(sheetFile),
];

/** The ground of the zone, as this moment of the story has it. */
export const groundKey = (zone: ZoneKey, progress: Progress): string =>
  groundOf(zone, seasonNow(progress));

/** What a zone needs: its own map and ground, and only what the school year may show. */
export function zoneFiles(zone: ZoneKey, progress: Progress): GameFile[] {
  const ground = groundKey(zone, progress);
  const crowded = STORY[progress.year]?.crowds.some((crowd) => crowd.zone === zone) === true;
  return [
    { kind: 'map', key: mapKey(zone), url: ZONES[zone].map },
    { kind: 'image', key: SCENERY, url: 'assets/gen/scenery.png' },
    { kind: 'image', key: ground, url: `assets/gen/${ground}.png` },
    ...sheetsOf(progress.year).map(sheetFile),
    ...(crowded
      ? [{ kind: 'sheet', key: CROWD, url: CROWD_SHEET.url, size: CROWD_SHEET.size } as const]
      : []),
  ];
}
