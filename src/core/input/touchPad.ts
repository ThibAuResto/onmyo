import { TOUCH } from '../../../data/ui/touch';

export type PadWay = 'up' | 'down' | 'left' | 'right';

/**
 * The button of the four ways under a thumb, `dx` and `dy` from their centre,
 * `held` being the one it already presses: it slides from one to the next.
 */
export function padWay(dx: number, dy: number, held: PadWay | null): PadWay | null {
  const { dead, turn } = TOUCH;
  const [across, along] = [Math.abs(dx), Math.abs(dy)];
  if (Math.hypot(dx, dy) < dead) return null;
  const wasAcross = held === 'left' || held === 'right';
  const isAcross =
    held === null ? across > along : wasAcross ? across * turn >= along : across > along * turn;
  if (isAcross) return dx < 0 ? 'left' : 'right';
  return dy < 0 ? 'up' : 'down';
}
