import {
  fighterArt,
  isPerson,
  SHEETS,
  sheetSize,
  sheetsOf,
  type SheetKey,
} from '../../data/characters';
import { SPECIES, type SpeciesId } from '../../data/combat/creatures';
import { CROWD_SHEET } from '../../data/crowds';
import { ZONES, type ZoneKey } from '../../data/maps/zones';
import { PLAYER_SHEETS, playerSheet } from '../../data/player';
import { groundOf, isDry } from '../../data/seasons';
import { STORY } from '../../data/story';
import { COVERS, DESK_FILE, NOTEBOOK_FILES, type Cover } from '../../data/ui/notebookArt';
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
export const titleKey = (look: TitleLook): string => `title-${look}`;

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

/** The notebooks of « My notebooks », and the table they lie on (`bun run backdrops:gen`). */
export const notebookKey = (cover: Cover): string => `notebook-${cover}`;
export const DESK_ART = 'notebook-desk';

/** What the title shows whatever the games are: the boat, the notebooks, and everyone the player may be. */
export const titleFiles = (): GameFile[] => [
  titleFile('arrival'),
  { kind: 'image', key: DESK_ART, url: DESK_FILE },
  ...COVERS.map((cover): GameFile => ({
    kind: 'image',
    key: notebookKey(cover),
    url: NOTEBOOK_FILES[cover],
  })),
  ...(Object.keys(PLAYER_SHEETS) as SheetKey[]).map(sheetFile),
];

/** What it shows of one game: where they stand, and with whom. */
export const titleGameFiles = (progress: Progress): GameFile[] => [
  titleFile(titleLook(progress)),
  ...titleTeam(progress).map(({ sheet }) => (isPerson(sheet) ? sheetFile(sheet) : fighter(sheet))),
];

const fighter = (sheet: SheetKey): GameFile => ({ kind: 'sheet', ...fighterArt(sheet) });

export const titleFile = (look: TitleLook): GameFile => ({
  kind: 'image',
  key: titleKey(look),
  url: TITLE_FILES[look],
});

/**
 * Who stands before the school: the player between their shiki and the first of
 * their creatures, then the others. Behind the door for good, they are not there:
 * the others wait (docs/year-7.md, step 13).
 */
export function titleTeam(progress: Progress): readonly Stander[] {
  const creature = (id: SpeciesId, dark = false): Stander => ({ sheet: SPECIES[id].sheet, dark });
  const [first, ...others] = progress.teamBonds.map(({ species, dark }) => creature(species, dark));
  return [
    ...(first === undefined ? [] : [first]),
    ...(progress.lastEnd === 'stayed'
      ? []
      : [{ sheet: playerSheet(progress.avatar), dark: false }]),
    ...(progress.shiki === null ? [] : [creature(progress.shiki)]),
    ...others,
  ];
}

/** Someone before the school: the player's sheet, or a creature's, drawn as it stands in battle. */
export interface Stander {
  readonly sheet: SheetKey;
  /** Gone over to darkness (#57). */
  readonly dark: boolean;
}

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
