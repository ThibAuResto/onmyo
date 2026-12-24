import type Phaser from 'phaser';
import type { TrackId } from '../../data/music/tracks';

const REGISTRY_KEY = 'music';

type Owner = { readonly registry: Phaser.Data.DataManager };

/** Says which track suits the moment; the music scene loads it and fades to it. */
export function wantMusic(owner: Owner, track: TrackId): void {
  owner.registry.set(REGISTRY_KEY, track);
}

/** The track last asked for: the theme until a scene asks for another. */
export function wantedMusic(owner: Owner): TrackId {
  return (owner.registry.get(REGISTRY_KEY) as TrackId | undefined) ?? 'theme';
}
