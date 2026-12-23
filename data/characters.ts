/**
 * Character sheets drawn on the map (Ninja Adventure, provisional art).
 * Keys are texture keys; an NPC in Tiled names one with its `sheet` property.
 */
export const SHEETS = {
  boy: 'assets/ninja/boy.png',
  kappa: 'assets/ninja/kappa.png',
  master: 'assets/ninja/master.png',
  /** The people of the academy's rooms (#112). */
  woman: 'assets/ninja/woman.png',
  princess: 'assets/ninja/princess.png',
  sorcerer: 'assets/ninja/sorcerer.png',
  villager3: 'assets/ninja/villager3.png',
  villager4: 'assets/ninja/villager4.png',
  bamboo: 'assets/ninja/bamboo.png',
  /** Stand-ins for Hayute, Iwabe and the lost yokai (on the shrine since #188), until the artist's (#114). */
  racoon: 'assets/ninja/racoon.png',
  mole: 'assets/ninja/mole.png',
  beast: 'assets/ninja/beast.png',
  /** AI art spike (#12): one front view repeated over the 4×4 layout (`bun run art:clean`). */
  fox: 'assets/ai/fox.png',
} as const;

export type SheetKey = keyof typeof SHEETS;

/** Sheets never drawn on a map, only in battle: the world scene skips them (the map test checks it). */
export const BATTLE_ONLY_SHEETS: ReadonlySet<SheetKey> = new Set<SheetKey>();

/**
 * The rival (docs/rival.md): a provisional look, the player's sheet tinted
 * apart, the same at the ceremony and on the map. His name is a text key.
 */
export const RIVAL = {
  name: 'npc.rival.name',
  sheet: 'boy',
  tint: 0xb7c4ff,
} as const satisfies { name: string; sheet: SheetKey; tint: number };

export function isSheetKey(value: string): value is SheetKey {
  return Object.hasOwn(SHEETS, value);
}
