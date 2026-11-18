/**
 * A Web Audio compressor always adds makeup gain, so it raises everything,
 * not only squeezes the peaks. This gain undoes it, for a hard knee
 * (Web Audio spec: makeup = 0.6 × the loss the curve gives a 0 dBFS input).
 */
export function makeupCompensation(thresholdDb: number, ratio: number): number {
  const lossDb = -thresholdDb * (1 - 1 / ratio);
  if (lossDb === 0) return 1;
  return 10 ** ((-0.6 * lossDb) / 20);
}
