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
  /** The keeper of the walled garden (#219). */
  monk: 'assets/ninja/monk.png',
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

/** Portraits shown in dialogues (Ninja Adventure, provisional art), `PORTRAIT_SIZE` px square. */
export const PORTRAIT_FILES = {
  'portrait-boy': 'assets/ninja/portraits/boy.png',
  'portrait-master': 'assets/ninja/portraits/master.png',
  'portrait-kappa': 'assets/ninja/portraits/kappa.png',
  'portrait-bamboo': 'assets/ninja/portraits/bamboo.png',
  'portrait-woman': 'assets/ninja/portraits/woman.png',
  'portrait-villager3': 'assets/ninja/portraits/villager3.png',
  'portrait-villager4': 'assets/ninja/portraits/villager4.png',
  'portrait-sorcerer': 'assets/ninja/portraits/sorcerer.png',
  'portrait-monk': 'assets/ninja/portraits/monk.png',
  'portrait-princess': 'assets/ninja/portraits/princess.png',
} as const;

export const PORTRAIT_SIZE = 38;

export interface PortraitDef {
  readonly texture: keyof typeof PORTRAIT_FILES;
  readonly tint?: number;
}

/**
 * Each speaker's portrait, by the text key of their name; null for one who has
 * none yet. A speaker left out is no one's face: a place, the omikuji.
 */
export const PORTRAITS: Readonly<Partial<Record<string, PortraitDef | null>>> = {
  'npc.sensei.name': { texture: 'portrait-master' },
  'npc.priest.name': { texture: 'portrait-master' },
  'npc.caretaker.name': { texture: 'portrait-master' },
  [RIVAL.name]: { texture: 'portrait-boy', tint: RIVAL.tint },
  // The fox's sheet does not come from the pack, which has no portrait of it.
  'npc.guardian.ardemont': null,
  'npc.guardian.sagemer': { texture: 'portrait-kappa' },
  'npc.guardian.sylvegarde': { texture: 'portrait-bamboo' },
  'npc.ume.name': { texture: 'portrait-woman' },
  'npc.sora.name': { texture: 'portrait-villager3' },
  'npc.nao.name': { texture: 'portrait-villager4' },
  'npc.kiku.name': { texture: 'portrait-sorcerer' },
  'npc.keeper.name': { texture: 'portrait-monk' },
  'npc.yuki.name': { texture: 'portrait-princess' },
};

export function isSheetKey(value: string): value is SheetKey {
  return Object.hasOwn(SHEETS, value);
}
