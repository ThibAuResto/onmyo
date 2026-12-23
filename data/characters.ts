import { PLAYER_SHEETS } from './player';

/**
 * Character sheets drawn on the map (Ninja Adventure, provisional art).
 * Keys are texture keys; an NPC in Tiled names one with its `sheet` property.
 */
export const SHEETS = {
  ...PLAYER_SHEETS,
  boy: 'assets/ninja/boy.png',
  /** Ren: the boy with other colours (src/core/art/recolor.ts). */
  ren: 'assets/gen/ren.png',
  master: 'assets/ninja/master.png',
  /** The people of the academy's rooms (#112). */
  woman: 'assets/ninja/woman.png',
  princess: 'assets/ninja/princess.png',
  sorcerer: 'assets/ninja/sorcerer.png',
  villager3: 'assets/ninja/villager3.png',
  villager4: 'assets/ninja/villager4.png',
  /** The keeper of the walled garden (#219). */
  monk: 'assets/ninja/monk.png',
  /** Year 1's creatures, drawn in code (src/core/art/creatures.ts, `bun run creatures:gen`). */
  aobi: 'assets/gen/creatures/aobi.png',
  kawaro: 'assets/gen/creatures/kawaro.png',
  takoro: 'assets/gen/creatures/takoro.png',
  hayute: 'assets/gen/creatures/hayute.png',
  iwabe: 'assets/gen/creatures/iwabe.png',
  kuromoya: 'assets/gen/creatures/kuromoya.png',
} as const;

export type SheetKey = keyof typeof SHEETS;

/** Side of one frame of a sheet, in pixels: large creatures take 64 (GAME_DESIGN.md §9.1). */
export function sheetSize(key: SheetKey): 32 | 64 {
  return key === 'kuromoya' ? 64 : 32;
}

/** Sheets never drawn on a map, only in battle: the world scene skips them (the map test checks it). */
export const BATTLE_ONLY_SHEETS: ReadonlySet<SheetKey> = new Set<SheetKey>();

/**
 * The rival (docs/rival.md): black hair and an indigo coat,
 * the same at the ceremony and on the map. His name is a text key.
 */
export const RIVAL = {
  name: 'npc.rival.name',
  sheet: 'ren',
} as const satisfies { name: string; sheet: SheetKey };

/** Portraits shown in dialogues (Ninja Adventure, provisional art), `PORTRAIT_SIZE` px square. */
export const PORTRAIT_FILES = {
  'portrait-boy': 'assets/ninja/portraits/boy.png',
  'portrait-master': 'assets/ninja/portraits/master.png',
  'portrait-ren': 'assets/gen/portraits/ren.png',
  'portrait-aobi': 'assets/gen/portraits/aobi.png',
  'portrait-kawaro': 'assets/gen/portraits/kawaro.png',
  'portrait-takoro': 'assets/gen/portraits/takoro.png',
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
  [RIVAL.name]: { texture: 'portrait-ren' },
  'npc.guardian.ardemont': { texture: 'portrait-aobi' },
  'npc.guardian.sagemer': { texture: 'portrait-kawaro' },
  'npc.guardian.sylvegarde': { texture: 'portrait-takoro' },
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
