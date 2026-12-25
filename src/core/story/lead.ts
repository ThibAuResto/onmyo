import type { TilePoint } from '../movement/Walker';

export type Led = 'near' | 'frets' | 'lost';

/** How someone led by the player fares, from where both are, in tiles. */
export function ledBy(
  player: TilePoint,
  led: TilePoint,
  { frets, lost }: { readonly frets: number; readonly lost: number },
): Led {
  const gap = Math.hypot(player.x - led.x, player.y - led.y);
  if (gap > lost) return 'lost';
  return gap > frets ? 'frets' : 'near';
}
