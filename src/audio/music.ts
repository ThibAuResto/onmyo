import type Phaser from 'phaser';
import type { TrackId } from '../../data/music/tracks';

const REGISTRY_KEY = 'music';
const HUSH_KEY = 'musicLevel';

type Owner = { readonly registry: Phaser.Data.DataManager };

/** Says which track suits the moment; the music scene loads it and fades to it. */
export function wantMusic(owner: Owner, track: TrackId): void {
  owner.registry.set(REGISTRY_KEY, track);
}

/** How loud it plays, from 0 to 1, under what the player set: a silence of the story. Back to 1 with the next zone. */
export function hushMusic(owner: Owner, level: number): void {
  owner.registry.set(HUSH_KEY, level);
}

export function musicLevel(owner: Owner): number {
  return (owner.registry.get(HUSH_KEY) as number | undefined) ?? 1;
}

/** The track last asked for: the theme until a scene asks for another. */
export function wantedMusic(owner: Owner): TrackId {
  return (owner.registry.get(REGISTRY_KEY) as TrackId | undefined) ?? 'theme';
}
