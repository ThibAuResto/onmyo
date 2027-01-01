import { GARDEN } from './garden';
import type { ZoneKey } from './maps/zones';

/** What a map is called, as a text key: shown as the player comes in (#338). */
export const PLACE_NAMES: Readonly<Record<ZoneKey, string>> = {
  outdoor: 'story.place.school',
  woods: 'story.place.forest',
  coast: 'story.place.coast',
  strand: 'story.place.strand',
  seabed: 'story.place.seabed',
  dream: 'story.place.dream',
  pass: 'story.place.pass',
  valley: 'story.place.valley',
  village: 'story.place.village',
  farRoom: 'story.place.farRoom',
  tokiHouse: 'story.place.tokiHouse',
  fields: 'story.place.fields',
  oldPath: 'story.place.oldPath',
  hearth: 'story.place.hearth',
  port: 'story.place.port',
  shrine: 'story.place.shrine',
  house: 'story.place.bed',
  hall: 'story.place.hall',
  classroom: 'story.place.classroom',
  kitchen: 'story.place.kitchen',
  library: 'story.place.library',
  office: 'story.place.office',
  threshold: 'story.place.threshold',
  whiteHill: 'story.place.whiteHill',
  within: 'story.place.within',
};

/** A part of a map with a name of its own: an area of its `story` layer. */
interface NamedPart {
  readonly zone: ZoneKey;
  readonly area: string;
  readonly name: string;
}

export const NAMED_PARTS: readonly NamedPart[] = [
  { zone: GARDEN.zone, area: GARDEN.area, name: 'story.place.garden' },
];
