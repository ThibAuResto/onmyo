/** Every `#rrggbb` of a palette, however its ramps are nested. */
export function hexesOf(palette: unknown): ReadonlySet<string> {
  if (typeof palette === 'string') return new Set([palette]);
  if (typeof palette !== 'object' || palette === null) return new Set();
  return new Set(Object.values(palette).flatMap((part) => [...hexesOf(part)]));
}
