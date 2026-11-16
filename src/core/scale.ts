/**
 * Largest whole-number zoom at which a base resolution fits a viewport.
 * Never below 1: on a tiny viewport the game overflows instead of blurring.
 */
export function integerZoom(
  viewportWidth: number,
  viewportHeight: number,
  baseWidth: number,
  baseHeight: number,
): number {
  if (baseWidth <= 0 || baseHeight <= 0) {
    throw new RangeError('Base resolution must be positive');
  }
  const fit = Math.min(viewportWidth / baseWidth, viewportHeight / baseHeight);
  return Math.max(1, Math.floor(fit));
}
