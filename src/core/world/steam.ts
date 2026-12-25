import { hash } from '../art/noise';
import type { Rect } from '../art/pixels';
import type { TilePoint } from '../movement/Walker';
import { TILE } from '../scale';
import type { Scenery } from './scenery';

/** The tiles of hot water of a zone. */
export function springsIn(scenery: Pick<Scenery, 'width' | 'height' | 'terrain'>): TilePoint[] {
  const springs: TilePoint[] = [];
  for (let y = 0; y < scenery.height; y++)
    for (let x = 0; x < scenery.width; x++)
      if (scenery.terrain(x, y) === 'hotSpring') springs.push({ x, y });
  return springs;
}

export interface Steaming {
  readonly share: number;
  readonly lifeMs: number;
  readonly rise: number;
  readonly drift: number;
  readonly radius: readonly [first: number, last: number];
  readonly alpha: number;
  readonly steps: number;
}

export interface Puff {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly alpha: number;
}

/** The puffs over these tiles of hot water at that time: only those in the view. */
export function puffsAt(
  steam: Steaming,
  springs: readonly TilePoint[],
  ms: number,
  view: Rect,
): Puff[] {
  return springs.flatMap(({ x, y }) => {
    if (hash(x, y, 420) > steam.share) return [];
    const turns = ms / steam.lifeMs + hash(x, y, 421);
    const life = Math.floor(turns);
    const age = Math.floor((turns - life) * steam.steps * 4) / (steam.steps * 4);
    const [first, last] = steam.radius;
    const puff = {
      // Each breath comes up somewhere else in its tile.
      x: Math.round((x + hash(life, x + y * 50, 422)) * TILE + age * steam.drift),
      y: Math.round((y + 0.3 + hash(life, x + y * 50, 423) * 0.6) * TILE - age * steam.rise),
      radius: Math.round(first + (last - first) * age),
      // It thickens, then thins.
      alpha: (Math.ceil(Math.sin(age * Math.PI) * steam.steps) / steam.steps) * steam.alpha,
    };
    const near =
      puff.x > view.x - last &&
      puff.x < view.x + view.width + last &&
      puff.y > view.y - last &&
      puff.y < view.y + view.height + last;
    return near && puff.alpha > 0 ? [puff] : [];
  });
}
