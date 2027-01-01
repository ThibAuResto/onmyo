import { CREATURE_CYCLES, idleRow, PERSON_CYCLES, restRow } from './gait';
import { PLAYER_SHEETS } from './player';

/**
 * Character sheets drawn on the map.
 * Keys are texture keys; an NPC in Tiled names one with its `sheet` property.
 */
export const SHEETS = {
  ...PLAYER_SHEETS,
  /** The people of the academy, drawn in code from data/people.ts (`bun run people:gen`). */
  ren: 'assets/gen/people/ren.png',
  yuki: 'assets/gen/people/yuki.png',
  nao: 'assets/gen/people/nao.png',
  sora: 'assets/gen/people/sora.png',
  mio: 'assets/gen/people/mio.png',
  mioSleeve: 'assets/gen/people/mioSleeve.png',
  /** Sora, the third night of the siege, with an ofuda she wrote herself. */
  soraOfuda: 'assets/gen/people/soraOfuda.png',
  student: 'assets/gen/people/student.png',
  sensei: 'assets/gen/people/sensei.png',
  director: 'assets/gen/people/director.png',
  priest: 'assets/gen/people/priest.png',
  caretaker: 'assets/gen/people/caretaker.png',
  ume: 'assets/gen/people/ume.png',
  /** Those who went back to the school, an ofuda on their chest (docs/year-7.md). */
  umeBound: 'assets/gen/people/umeBound.png',
  caretakerBound: 'assets/gen/people/caretakerBound.png',
  fisherBound: 'assets/gen/people/fisherBound.png',
  elderBound: 'assets/gen/people/elderBound.png',
  directorBound: 'assets/gen/people/directorBound.png',
  motherBound: 'assets/gen/people/motherBound.png',
  studentBound: 'assets/gen/people/studentBound.png',
  senseiBroom: 'assets/gen/people/senseiBroom.png',
  senseiSeated: 'assets/gen/people/senseiSeated.png',
  /** The morning after (docs/year-7.md, step 13). */
  soraSits: 'assets/gen/people/soraSits.png',
  directorSits: 'assets/gen/people/directorSits.png',
  renBag: 'assets/gen/people/renBag.png',
  soraBound: 'assets/gen/people/soraBound.png',
  kiku: 'assets/gen/people/kiku.png',
  keeper: 'assets/gen/people/keeper.png',
  /** The village of Asanagi (docs/year-3.md). */
  toki: 'assets/gen/people/toki.png',
  fisher: 'assets/gen/people/fisher.png',
  elder: 'assets/gen/people/elder.png',
  /** Its children (docs/year-4.md). */
  kidBlue: 'assets/gen/people/kidBlue.png',
  kidRose: 'assets/gen/people/kidRose.png',
  /** Year 1's creatures, drawn in code (src/core/art/creatures.ts, `bun run creatures:gen`). */
  aobi: 'assets/gen/creatures/aobi.png',
  kawaro: 'assets/gen/creatures/kawaro.png',
  takoro: 'assets/gen/creatures/takoro.png',
  hayute: 'assets/gen/creatures/hayute.png',
  iwabe: 'assets/gen/creatures/iwabe.png',
  kuromoya: 'assets/gen/creatures/kuromoya.png',
  /** Year 2's, in the rice fields (src/core/art/creaturesYear2.ts). */
  tadoro: 'assets/gen/creatures/tadoro.png',
  teruga: 'assets/gen/creatures/teruga.png',
  tsuzumo: 'assets/gen/creatures/tsuzumo.png',
  /** Year 3's, on the coast (src/core/art/creaturesYear3.ts). */
  isabi: 'assets/gen/creatures/isabi.png',
  tsuyuma: 'assets/gen/creatures/tsuyuma.png',
  hamatsu: 'assets/gen/creatures/hamatsu.png',
  /** The wolf of the old path, up, then sat down. */
  okuro: 'assets/gen/creatures/okuro.png',
  okuroSit: 'assets/gen/creatures/okuroSit.png',
  /** The house shiki, laid down (src/core/art/lying.ts). */
  aobiLies: 'assets/gen/creatures/aobiLies.png',
  kawaroLies: 'assets/gen/creatures/kawaroLies.png',
  takoroLies: 'assets/gen/creatures/takoroLies.png',
  /** Year 4's, on the pass (src/core/art/creaturesYear4.ts). */
  taruhi: 'assets/gen/creatures/taruhi.png',
  obiko: 'assets/gen/creatures/obiko.png',
  yudaki: 'assets/gen/creatures/yudaki.png',
  /** Year 5's, in the cherry valley (src/core/art/creaturesYear5.ts). */
  hanobu: 'assets/gen/creatures/hanobu.png',
  oboroga: 'assets/gen/creatures/oboroga.png',
  madeka: 'assets/gen/creatures/madeka.png',
  sagibi: 'assets/gen/creatures/sagibi.png',
  ikunagi: 'assets/gen/creatures/ikunagi.png',
  kiriami: 'assets/gen/creatures/kiriami.png',
  /** The great clam of the strand (src/core/art/shinro.ts). */
  shinro: 'assets/gen/creatures/shinro.png',
  /** The catfish of the frozen lake (src/core/art/yurazu.ts). */
  yurazu: 'assets/gen/creatures/yurazu.png',
  /** The shadow at the head of the parade (src/core/art/miagero.ts). */
  miageroTall: 'assets/gen/creatures/miageroTall.png',
  /** Year 7's, in the empty school, and Miagero for whoever does not look up (src/core/art/creaturesYear7.ts). */
  shojime: 'assets/gen/creatures/shojime.png',
  usukemu: 'assets/gen/creatures/usukemu.png',
  miagero: 'assets/gen/creatures/miagero.png',
  /** The one behind the door: a pose a column, never a way she faces (src/core/art/machiyoi.ts). */
  machiyoi: 'assets/gen/machiyoi.png',
  /** The guardians of the shrine: the houses' species, grown up. */
  guardianAobi: 'assets/gen/guardians/aobi.png',
  guardianKawaro: 'assets/gen/guardians/kawaro.png',
  guardianTakoro: 'assets/gen/guardians/takoro.png',
  /** The last spring of one of them (data/farewell.ts): asleep, then how he goes. */
  guardianAobiLast: 'assets/gen/guardians/aobiLast.png',
  guardianKawaroLast: 'assets/gen/guardians/kawaroLast.png',
  guardianTakoroLast: 'assets/gen/guardians/takoroLast.png',
  /** The last of the three: worn out and knowing nobody, then bound again for good (docs/year-6.md, step 10). */
  guardianAobiRoused: 'assets/gen/guardians/aobiRoused.png',
  guardianKawaroRoused: 'assets/gen/guardians/kawaroRoused.png',
  guardianTakoroRoused: 'assets/gen/guardians/takoroRoused.png',
  guardianAobiRest: 'assets/gen/guardians/aobiRest.png',
  guardianKawaroRest: 'assets/gen/guardians/kawaroRest.png',
  guardianTakoroRest: 'assets/gen/guardians/takoroRest.png',
  guardianAobiSealed: 'assets/gen/guardians/aobiSealed.png',
  guardianKawaroSealed: 'assets/gen/guardians/kawaroSealed.png',
  guardianTakoroSealed: 'assets/gen/guardians/takoroSealed.png',
} as const;

export type SheetKey = keyof typeof SHEETS;

/** Sheets first seen after year 1: a game loads them from that year on, never before (GAME_DESIGN.md §10.3). */
const SHEET_YEARS: Readonly<Partial<Record<SheetKey, number>>> = {
  machiyoi: 7,
  umeBound: 7,
  caretakerBound: 7,
  fisherBound: 7,
  elderBound: 7,
  directorBound: 7,
  motherBound: 7,
  studentBound: 7,
  senseiBroom: 7,
  senseiSeated: 7,
  soraBound: 7,
  soraSits: 7,
  directorSits: 7,
  renBag: 7,
  mio: 2,
  mioSleeve: 2,
  soraOfuda: 6,
  tadoro: 2,
  teruga: 2,
  tsuzumo: 2,
  okuro: 2,
  okuroSit: 2,
  aobiLies: 5,
  kawaroLies: 5,
  takoroLies: 5,
  toki: 3,
  fisher: 3,
  elder: 3,
  kidBlue: 4,
  kidRose: 4,
  isabi: 3,
  tsuyuma: 3,
  hamatsu: 3,
  shinro: 3,
  taruhi: 4,
  obiko: 4,
  yudaki: 4,
  yurazu: 4,
  hanobu: 5,
  oboroga: 5,
  madeka: 5,
  sagibi: 6,
  ikunagi: 6,
  kiriami: 6,
  miageroTall: 5,
  shojime: 7,
  usukemu: 7,
  miagero: 7,
  guardianAobiLast: 5,
  guardianKawaroLast: 5,
  guardianTakoroLast: 5,
  guardianAobiRoused: 6,
  guardianKawaroRoused: 6,
  guardianTakoroRoused: 6,
  guardianAobiRest: 6,
  guardianKawaroRest: 6,
  guardianTakoroRest: 6,
  guardianAobiSealed: 6,
  guardianKawaroSealed: 6,
  guardianTakoroSealed: 6,
};

/** The first school year a game may show that sheet. */
export const sheetSince = (key: SheetKey): number => SHEET_YEARS[key] ?? 1;

/** Every sheet a game may show on its maps in that school year. */
export const sheetsOf = (year: number): SheetKey[] =>
  (Object.keys(SHEETS) as SheetKey[]).filter(
    (key) => !BATTLE_ONLY_SHEETS.has(key) && sheetSince(key) <= year,
  );

/** Creatures one tile wide and high. Every other one and every person take a frame of 64 (GAME_DESIGN.md §9.1), Shinro, Yurazu and Miagero one of 192. */
const SMALL_SHEETS: ReadonlySet<SheetKey> = new Set<SheetKey>([
  'aobi',
  'kawaro',
  'aobiLies',
  'kawaroLies',
  'takoroLies',
  'takoro',
  'hayute',
  'iwabe',
  'tadoro',
  'teruga',
  'tsuzumo',
  'isabi',
  'tsuyuma',
  'hamatsu',
  'obiko',
  'hanobu',
  'miagero',
]);

/** Side of one frame of a sheet, in pixels. */
export function sheetSize(key: SheetKey): 32 | 64 | 192 {
  if (key === 'machiyoi' || key === 'shinro' || key === 'yurazu' || key === 'miageroTall')
    return 192;
  return SMALL_SHEETS.has(key) ? 32 : 64;
}

/** Whether a sheet is someone's, with the rows of data/gait.ts: `bun run people:gen` writes to these folders. */
export const isPerson = (key: SheetKey): boolean => /\/(people|player)\//.test(SHEETS[key]);

/** How the character of a sheet walks and runs. */
export const cyclesOf = (key: SheetKey): typeof PERSON_CYCLES =>
  isPerson(key) ? PERSON_CYCLES : CREATURE_CYCLES;

/** The row of a sheet at rest, by the time; null for a guardian, who stands still. */
export function restOf(key: SheetKey): ((ms: number) => number) | null {
  if (isPerson(key)) return idleRow;
  return SHEETS[key].includes('/creatures/') ? restRow : null;
}

/**
 * The origin that stands a sprite on its tile, placed at the tile's centre:
 * a frame of 64 rises over the tile and half a tile out on each side, a larger one as much as it needs.
 */
export function standingOrigin(key: SheetKey): { readonly x: number; readonly y: number } {
  const size = sheetSize(key);
  return { x: 0.5, y: size === 32 ? 0.5 : 1 - 16 / size };
}

/** Each creature as it stands in battle: two frames, front then back (src/core/art/fighters.ts). */
const FIGHTER_SIZES = {
  aobi: 96,
  kawaro: 96,
  takoro: 96,
  hayute: 96,
  iwabe: 96,
  kuromoya: 128,
  tadoro: 96,
  teruga: 96,
  tsuzumo: 96,
  isabi: 96,
  tsuyuma: 96,
  hamatsu: 96,
  okuro: 128,
  shinro: 128,
  taruhi: 128,
  obiko: 96,
  yudaki: 128,
  yurazu: 128,
  hanobu: 96,
  oboroga: 128,
  madeka: 128,
  sagibi: 128,
  ikunagi: 128,
  kiriami: 128,
  miageroTall: 128,
  shojime: 96,
  usukemu: 96,
  miagero: 96,
  machiyoi: 128,
  guardianAobiRoused: 112,
  guardianKawaroRoused: 112,
  guardianTakoroRoused: 112,
} as const satisfies Partial<Record<SheetKey, number>>;

export interface FighterArt {
  readonly key: string;
  readonly url: string;
  /** Side of a frame, in px. */
  readonly size: number;
}

/** The battle drawing of the species whose map sheet is `sheet`. */
export function fighterArt(sheet: string): FighterArt {
  const size = (FIGHTER_SIZES as Readonly<Record<string, number>>)[sheet];
  if (size === undefined) throw new Error(`No battle drawing for "${sheet}"`);
  return { key: `fighter-${sheet}`, url: `assets/gen/fighters/${sheet}.png`, size };
}

/** Sheets never drawn on a map, only in battle: the world scene skips them (the map test checks it). */
export const BATTLE_ONLY_SHEETS: ReadonlySet<SheetKey> = new Set<SheetKey>();

/**
 * The rival (docs/rival.md): black hair, an indigo coat and a red scarf,
 * the same at the ceremony and on the map. His name is a text key.
 */
export const RIVAL = {
  name: 'npc.rival.name',
  sheet: 'ren',
} as const satisfies { name: string; sheet: SheetKey };

/** Portraits shown in dialogues, `PORTRAIT_SIZE` px square, drawn in code. */
export const PORTRAIT_FILES = {
  'portrait-ren': 'assets/gen/portraits/ren.png',
  'portrait-yuki': 'assets/gen/portraits/yuki.png',
  'portrait-nao': 'assets/gen/portraits/nao.png',
  'portrait-sora': 'assets/gen/portraits/sora.png',
  'portrait-mio': 'assets/gen/portraits/mio.png',
  'portrait-sensei': 'assets/gen/portraits/sensei.png',
  'portrait-director': 'assets/gen/portraits/director.png',
  'portrait-priest': 'assets/gen/portraits/priest.png',
  'portrait-caretaker': 'assets/gen/portraits/caretaker.png',
  'portrait-ume': 'assets/gen/portraits/ume.png',
  'portrait-kiku': 'assets/gen/portraits/kiku.png',
  'portrait-keeper': 'assets/gen/portraits/keeper.png',
  'portrait-toki': 'assets/gen/portraits/toki.png',
  'portrait-fisher': 'assets/gen/portraits/fisher.png',
  'portrait-elder': 'assets/gen/portraits/elder.png',
  'portrait-kidBlue': 'assets/gen/portraits/kidBlue.png',
  'portrait-kidRose': 'assets/gen/portraits/kidRose.png',
  'portrait-aobi': 'assets/gen/portraits/aobi.png',
  'portrait-kawaro': 'assets/gen/portraits/kawaro.png',
  'portrait-takoro': 'assets/gen/portraits/takoro.png',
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
  'npc.sensei.name': { texture: 'portrait-sensei' },
  'npc.director.name': { texture: 'portrait-director' },
  'npc.priest.name': { texture: 'portrait-priest' },
  'npc.caretaker.name': { texture: 'portrait-caretaker' },
  [RIVAL.name]: { texture: 'portrait-ren' },
  'npc.guardian.ardemont': { texture: 'portrait-aobi' },
  'npc.guardian.sagemer': { texture: 'portrait-kawaro' },
  'npc.guardian.sylvegarde': { texture: 'portrait-takoro' },
  'npc.ume.name': { texture: 'portrait-ume' },
  'npc.sora.name': { texture: 'portrait-sora' },
  'npc.mio.name': { texture: 'portrait-mio' },
  'npc.mioHayute.name': null,
  'npc.machiyoi.name': null,
  // Two faces in the ranks, of a line each.
  'npc.student.name': null,
  'npc.mother.name': null,
  'npc.hidden.name': null,
  'npc.mioHayute.wild': null,
  'npc.nao.name': { texture: 'portrait-nao' },
  'npc.kiku.name': { texture: 'portrait-kiku' },
  'npc.keeper.name': { texture: 'portrait-keeper' },
  'npc.toki.name': { texture: 'portrait-toki' },
  'npc.fisher.name': { texture: 'portrait-fisher' },
  'npc.elder.name': { texture: 'portrait-elder' },
  'npc.kidBlue.name': { texture: 'portrait-kidBlue' },
  'npc.kidRose.name': { texture: 'portrait-kidRose' },
  'npc.yuki.name': { texture: 'portrait-yuki' },
};

export function isSheetKey(value: string): value is SheetKey {
  return Object.hasOwn(SHEETS, value);
}

/** Those who went across, an ofuda on their chest: spoken to, they do not turn (docs/year-7.md, step 3). */
export const TURNS_TO_NOBODY: ReadonlySet<SheetKey> = new Set<SheetKey>([
  'machiyoi',
  'umeBound',
  'caretakerBound',
  'fisherBound',
  'elderBound',
  'directorBound',
  'motherBound',
  'studentBound',
  'soraBound',
  'soraSits',
  'directorSits',
  'renBag',
]);
