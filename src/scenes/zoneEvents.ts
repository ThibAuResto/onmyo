import type Phaser from 'phaser';
import type { ZoneKey } from '../../data/maps/zones';

/** The player just arrived in a zone through a door: what the auto-save will record. */
export interface ZoneChange {
  readonly zone: ZoneKey;
  readonly spawn: string;
}

const ZONE_CHANGED = 'zone-changed';

/** Announces, game-wide, that the player arrived in a new zone. */
export function emitZoneChange(game: Phaser.Game, change: ZoneChange): void {
  game.events.emit(ZONE_CHANGED, change);
}

/**
 * Hook for anything that reacts to a zone change (the auto-save, GAME_DESIGN §10.5).
 * Returns a function that unsubscribes.
 */
export function onZoneChange(
  game: Phaser.Game,
  listener: (change: ZoneChange) => void,
): () => void {
  game.events.on(ZONE_CHANGED, listener);
  return () => game.events.off(ZONE_CHANGED, listener);
}
