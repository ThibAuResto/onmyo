import type Phaser from 'phaser';
import { standingOrigin, type SheetKey } from '../../data/characters';
import type { Direction, TilePoint } from '../core/movement/Walker';
import type { Point } from '../core/movement/path';
import { TILE } from './screen';

/** Character sheets: one column per direction, a row by pose (data/gait.ts). */
export const SHEET_COLUMNS = 4;
export const SHEET_COLUMN: Record<Direction, number> = { down: 0, up: 1, left: 2, right: 3 };

/** Over everything of a room, under what floats over it (`EveningDef.dark`, data/story.ts). */
export const ROOM_DARK_DEPTH = 1e6;

export const frameAt = (column: number, row: number): number => column + row * SHEET_COLUMNS;

/** Where in its character sheet the frame a sprite shows is. */
export function cellOf(sprite: Phaser.GameObjects.Sprite): { column: number; row: number } {
  const frame = Number(sprite.frame.name);
  return { column: frame % SHEET_COLUMNS, row: Math.floor(frame / SHEET_COLUMNS) };
}

/** Stands a sprite on its tile, whatever the size of its frame. */
export function stand(sprite: Phaser.GameObjects.Sprite, sheet: SheetKey): void {
  const { x, y } = standingOrigin(sheet);
  sprite.setOrigin(x, y);
}

/** Which way a walker faces going from `a` to `b`: the larger move wins. */
export function facingTo(a: Point, b: Point): Direction {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}

/** The middle of a tile, in world px. */
export const centreOf = (tile: TilePoint): Point => ({
  x: tile.x * TILE + TILE / 2,
  y: tile.y * TILE + TILE / 2,
});
