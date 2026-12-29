import { TOUCH } from '../../../data/ui/touch';

export type PadWay = 'up' | 'down' | 'left' | 'right';

/** What a thumb on the cross asks for. */
export interface PadPush {
  readonly way: PadWay | null;
  readonly run: boolean;
}

export const NO_PUSH: PadPush = { way: null, run: false };

/** The way a thumb pushes, `dx` and `dy` from the cross's centre, `held` being the way it already goes. */
export function padPush(dx: number, dy: number, held: PadWay | null): PadPush {
  const { pad, turn } = TOUCH;
  const [across, along] = [Math.abs(dx), Math.abs(dy)];
  const far = Math.hypot(dx, dy);
  if (far < pad.dead) return NO_PUSH;
  const wasAcross = held === 'left' || held === 'right';
  const isAcross =
    held === null ? across > along : wasAcross ? across * turn >= along : across > along * turn;
  const way = isAcross ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
  return { way, run: far >= pad.run };
}
