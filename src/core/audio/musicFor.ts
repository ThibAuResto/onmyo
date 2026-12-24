import { ZONES, type ZoneDef, type ZoneKey } from '../../../data/maps/zones';
import { NIGHT_MUSIC, type TrackId } from '../../../data/music/tracks';

/** The track of a zone at an hour of the day. Indoors, the hour changes nothing. */
export function musicFor(zone: ZoneKey, hour: number): TrackId {
  const { outdoors }: ZoneDef = ZONES[zone];
  if (!outdoors) return 'indoors';
  if (hour >= NIGHT_MUSIC.from || hour < NIGHT_MUSIC.to) return 'night';
  if (zone === 'oldPath' || zone === 'hearth') return 'woods';
  return zone === 'woods' || zone === 'fields' ? zone : 'theme';
}
