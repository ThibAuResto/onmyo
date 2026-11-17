/** The value after `current` in `values`, back to the first after the last (or if not listed). */
export function nextInCycle<T>(values: readonly T[], current: T): T {
  const next = values[(values.indexOf(current) + 1) % values.length];
  if (next === undefined) throw new Error('Nothing to cycle through');
  return next;
}
