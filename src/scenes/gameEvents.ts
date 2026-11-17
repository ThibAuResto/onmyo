import type Phaser from 'phaser';
import type { ZoneKey } from '../../data/maps/zones';
import type { BattleEnd } from './BattleScene';

/** The player just arrived in a zone through a door: what the auto-save records. */
export interface ZoneChange {
  readonly zone: ZoneKey;
  readonly spawn: string;
}

const ZONE_CHANGED = 'zone-changed';
const BATTLE_ENDED = 'battle-ended';

/** Announces, game-wide, that a fight is over and its outcome recorded. */
export function emitBattleEnd(game: Phaser.Game, end: BattleEnd): void {
  game.events.emit(BATTLE_ENDED, end);
}

/** Hook for anything that reacts to the end of a fight (the auto-save). Returns the unsubscribe. */
export function onBattleEnd(game: Phaser.Game, listener: (end: BattleEnd) => void): () => void {
  game.events.on(BATTLE_ENDED, listener);
  return () => game.events.off(BATTLE_ENDED, listener);
}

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
