/**
 * Character sheets drawn on the map (Ninja Adventure, provisional art).
 * Keys are texture keys; an NPC in Tiled names one with its `sheet` property.
 */
export const SHEETS = {
  boy: 'assets/ninja/boy.png',
  kappa: 'assets/ninja/kappa.png',
  master: 'assets/ninja/master.png',
  bamboo: 'assets/ninja/bamboo.png',
} as const;

export type SheetKey = keyof typeof SHEETS;

export function isSheetKey(value: string): value is SheetKey {
  return Object.hasOwn(SHEETS, value);
}
