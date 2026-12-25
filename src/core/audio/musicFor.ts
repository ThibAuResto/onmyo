import { ZONES, type ZoneDef, type ZoneKey } from '../../../data/maps/zones';
import { NIGHT_MUSIC, type TrackId } from '../../../data/music/tracks';

/** The track of a zone at an hour of the day. Indoors, the hour changes nothing. */
export function musicFor(zone: ZoneKey, hour: number): TrackId {
  const { outdoors, asShiki, music }: ZoneDef = ZONES[zone];
  if (!outdoors) return 'indoors';
  // A dream has no hour.
  if (asShiki === true && music !== undefined) return music;
  if (hour >= NIGHT_MUSIC.from || hour < NIGHT_MUSIC.to) return 'night';
  return music ?? 'theme';
}
