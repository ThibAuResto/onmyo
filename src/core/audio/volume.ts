/** A volume setting: 0 (silent) to 100 % of the volume the game was mixed at. */
export const VOLUME = { max: 100, step: 10 } as const;

export function isVolume(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    value >= 0 &&
    value <= VOLUME.max &&
    Number.isInteger(value / VOLUME.step)
  );
}

/** The setting one step up (1) or down (-1), stopping at both ends. */
export function stepVolume(percent: number, by: 1 | -1): number {
  return Math.min(VOLUME.max, Math.max(0, percent + by * VOLUME.step));
}

/**
 * The gain of a volume setting. Squared: the ear hears loudness on a curve,
 * so 50 % sounds about half as loud, where a gain of 0.5 hardly drops.
 */
export function volumeGain(percent: number): number {
  return (percent / VOLUME.max) ** 2;
}
