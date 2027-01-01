/**
 * What stands on the maps (#235): how much ground each thing takes, and the
 * light it gives. How it looks is drawn by src/core/art/scenery/.
 */
/** How a fire burns (data/effects.ts). */
export type FireLook = 'fire' | 'coastFire';

export interface PropDef {
  /** Rows of tiles it stands on, the lowest last: `#` blocks the way, `.` lets through. */
  readonly foot: readonly string[];
  /** Lies on the ground, under whoever walks there. */
  readonly flat?: true;
  /** Hides the feet of whoever stands in it. */
  readonly wade?: true;
  /** One sees who is behind it. */
  readonly open?: true;
  /** A light that burns at night: its height over the ground, in px. */
  readonly light?: number;
  /** A fire: where it burns in the drawing, in px. */
  readonly fire?: { readonly x: number; readonly y: number; readonly look?: FireLook };
}

const BUILDING = ['#######', '#######', '#######', '###.###'] as const;
const ONE = ['#'] as const;
const TWO = ['##'] as const;
const GROUND = ['.'] as const;

export const PROPS = {
  // Outdoors
  cedar0: { foot: ONE },
  cedar1: { foot: ONE },
  cedar2: { foot: ONE },
  cedar3: { foot: ONE },
  cedar4: { foot: ONE },
  bamboo0: { foot: ONE },
  bamboo1: { foot: ONE },
  pine: { foot: ONE },
  sakura: { foot: ONE },
  oldSakura: { foot: ONE },
  maple: { foot: ONE },
  bush: { foot: ONE },
  azalea: { foot: ONE },
  camellia: { foot: ONE },
  reeds0: { foot: GROUND, wade: true },
  reeds1: { foot: GROUND, wade: true },
  bellflower: { foot: GROUND, flat: true },
  spiderlily: { foot: GROUND, flat: true },
  daisy: { foot: GROUND, flat: true },
  fern: { foot: GROUND, flat: true },
  lilies: { foot: ONE, flat: true },
  pebble: { foot: ONE },
  rock: { foot: TWO },
  cliff: { foot: ['####', '####'] },
  ropedRock: { foot: ['##', '##'] },
  stoneLantern: { foot: ONE, light: 29 },
  paperLantern: { foot: ONE },
  torii: { foot: ['#.#'], open: true },
  /** Ren's, where his guardian lay. */
  renCoat: { foot: ONE, open: true },
  foxLeft: { foot: ONE },
  foxRight: { foot: ONE },
  moonStone: { foot: ['##', '##'] },
  jizo: { foot: TWO },
  campfire: { foot: TWO, light: 24, fire: { x: 30, y: 40 } },
  noticeBoard: { foot: TWO },
  scarecrow: { foot: ONE, open: true },
  harvestLantern: { foot: ONE, open: true, light: 40 },
  riceRack: { foot: ['###'] },
  fieldHut: { foot: ['###', '###'] },
  /** Shuts the way to the fields: bamboo across the path, seen from its end. */
  fieldGate: { foot: ['#', '#', '#'], open: true },
  /** The way down to the port: shut until a boat comes in, and a sign over it. */
  portGate: { foot: TWO, open: true },
  portGateOpen: { foot: ['..'], open: true },
  /** Shuts the walled garden, between the ends of its wall. */
  gardenGate: { foot: TWO },
  /** Dumplings and susuki, for the harvest moon. */
  moonStand: { foot: TWO },
  // The old hearth, in the hills.
  ruin0: { foot: ['####', '####'] },
  ruin1: { foot: ['####', '####'] },
  lowWall: { foot: ['###'] },
  oldHearth: { foot: TWO },
  oldHearthLit: { foot: TWO, light: 34, fire: { x: 36, y: 42 } },
  namedStone: { foot: ONE },
  fallenCedar: { foot: ['####'] },
  threeFigures: { foot: ['##'] },
  mossRopeFox: { foot: ['..'], flat: true },
  mossRopeKappa: { foot: ['..'], flat: true },
  mossRopeBamboo: { foot: ['..'], flat: true },
  ofudaStake: { foot: ONE },
  // The first snow, and the mist after it, across the way to the woods.
  snowDrift: { foot: ['####'], open: true },
  mistBank: { foot: ['####'], open: true },
  asleepHayute: { foot: ONE },
  asleepIwabe: { foot: ONE },
  asleepTsuzumo: { foot: ONE },
  asleepTeruga: { foot: ONE },
  // The coast of Asanagi.
  bentPine: { foot: ONE },
  bentPineSmall: { foot: ONE },
  turnedBoat: { foot: ['####'], open: true },
  driftwood: { foot: ['###'], open: true },
  seaRock: { foot: TWO },
  shells: { foot: GROUND, flat: true },
  // The guardian of the third house, as he was found, then his place (src/core/art/scenery/traces.ts).
  stillFox: { foot: ONE },
  stillKappa: { foot: ONE },
  stillBamboo: { foot: ONE },
  traceFox: { foot: GROUND, flat: true },
  traceKappa: { foot: GROUND, flat: true },
  traceBamboo: { foot: GROUND, flat: true },
  // The evening of the wishes, year 6 (src/core/art/scenery/wishes.ts).
  wishBamboo: { foot: ['######'] },
  wishBambooDown: { foot: ['#####'] },
  futonMade: { foot: ['#', '#'] },
  // The bottom of the sea, year 6 (src/core/art/scenery/seabed.ts).
  kelp0: { foot: ONE },
  kelp1: { foot: ONE },
  kelp2: { foot: ONE },
  wreck: { foot: ['####'] },
  anchor: { foot: ONE },
  ribs: { foot: ['###'], open: true },
  deadNets: { foot: ['###'], open: true },
  giantShell: { foot: TWO },
  /** Across its crack: nothing, then the mast laid there. */
  openCrack: { foot: ['##'], flat: true },
  mastBridge: { foot: ['..', '..', '..', '..', '..'], flat: true },
  farHouse: { foot: ['#####', '#####', '#####', '##.##'] },
  // Where Shinro has lain, on the strand: she stands in the gap.
  clamHollow: { foot: ['#######', '#######', '###.###'], flat: true },
  /** Shinro, shut for good. */
  shinroShut: { foot: ['######'] },
  // Its village.
  fisherHouse0: { foot: ['####', '####', '####'] },
  fisherHouse1: { foot: ['####', '####', '####'] },
  tokiHouse: { foot: ['#####', '#####', '#####', '##.##'] },
  fishRack: { foot: ['###'], open: true },
  coastHearth: { foot: ['###', '###'] },
  coastFire: { foot: ['###', '###'], light: 74, fire: { x: 56, y: 42, look: 'coastFire' } },
  // The pass: always under the snow.
  snowPole: { foot: ONE, open: true },
  icicleRock: { foot: TWO },
  iceCliff: { foot: ['####', '####'] },
  bathBucket: { foot: ONE },
  // The last night of the year, in the courtyard: the shrine's bell, and the log that strikes it.
  newYearBell: { foot: ['###'] },
  bellLog: { foot: TWO, open: true },
  // On its lake: the stone that nailed Yurazu, broken or closed again, and he, asleep under the ice.
  splitStone: { foot: ['###'] },
  nailStone: { foot: ['###'] },
  yurazuDeep: { foot: ['........'], flat: true },
  guardRing: { foot: ['...'], flat: true },
  // The cherry valley, and Kiku's lesson
  ofudaRope: { foot: ['###'], open: true },
  // The night of the parade, and what it leaves (src/core/art/scenery/parade.ts).
  barredGate: { foot: ['####'] },
  fallenGate: { foot: ['#..#'] },
  fallenWing: { foot: ['###'] },
  /** The floor of the great hall, open over what is under it. */
  brokenFloor: { foot: ['###'] },
  burrow: { foot: ['##'] },
  strawMats: { foot: ['###'], open: true },
  // Sensei Hoshi's: he comes to take the petals off their backs.
  rake: { foot: GROUND, open: true },
  // Across the great hall, from the sealed door to the way in.
  chalkLine: { foot: GROUND, flat: true },
  // By the road to the valley, year 6: Mio's marks on it.
  roadWall: { foot: ONE, open: true },
  roadWallChalk: { foot: ONE, open: true },
  rice0: { foot: GROUND, wade: true },
  rice1: { foot: GROUND, wade: true },
  barrel: { foot: ONE },
  crates: { foot: TWO },
  nets: { foot: ['###'] },
  boat: { foot: ['####'] },
  /** What was left of the sea when the boat of year 6 touched the bottom: the whole width of the port's map. */
  lastSea: { foot: ['#'.repeat(30), '#'.repeat(30), '#'.repeat(30)], flat: true },
  greatHall: { foot: BUILDING },
  dormitory: { foot: BUILDING },
  classrooms: { foot: BUILDING },
  shrineHall: { foot: ['#######', '#######', '#######'] },
  storehouse: { foot: ['####', '####', '####'] },
  noodleStall: { foot: ['###', '###'] },
  inn: { foot: ['####', '####', '####'] },
  // Indoors. What hangs on a wall has its foot in it.
  futonBlue: { foot: ['#', '#'] },
  futonRose: { foot: ['#', '#'] },
  andon: { foot: ONE },
  tansu: { foot: TWO },
  bookshelf: { foot: TWO },
  irori: { foot: ['##', '##'] },
  teaTable: { foot: TWO },
  mealTable: { foot: ['###', '###'] },
  /** The same, cleared; and with one bowl left, a lid on it. */
  bareTable: { foot: ['###', '###'] },
  soupTable: { foot: ['###', '###'] },
  desk: { foot: ['###'] },
  blackboard: { foot: ['###'] },
  mountainScroll: { foot: ONE },
  starScroll: { foot: ONE },
  flameBanner: { foot: ONE },
  waveBanner: { foot: ONE },
  leafBanner: { foot: ONE },
  sealedDoor: { foot: ['###', '###'] },
  openDoor: { foot: ['###', '#.#'], open: true },
  /** The great door, from the side of whoever stays. */
  doorWithin: { foot: ['###', '###'] },
  /** In the sky, over the hill behind the door. */
  hillMoon: { foot: ['.....'], flat: true },
  moonGate: { foot: ['###', '#.#'], open: true },
  /** The first he ever bound, still standing (docs/year-7.md, step 9). */
  oldIwabe: { foot: ONE },
  founderScreen: { foot: TWO },
  stove: { foot: TWO },
  pillar: { foot: ONE },
  bonsai: { foot: ONE },
  starGlobe: { foot: ONE },
  letterTray: { foot: ONE },
  tideScroll: { foot: ONE },
  /** The house across the water: its window, its table with one bowl, and what is under it. */
  farWindow: { foot: ['###'] },
  loneTable: { foot: TWO },
  eveningTally: { foot: ['....'], flat: true },
  /** The library in Yuki's barrow, and the one forgotten on purpose. */
  bookBarrow: { foot: TWO },
  leftBook: { foot: ['.'], flat: true },
  /** Asanagi in year 7: steps that go one way, Toki's bowls still full, and what two of them left. */
  footprints: { foot: ['....'], flat: true },
  bowlsFew: { foot: ['###'] },
  bowlsSome: { foot: ['###'] },
  bowlsMany: { foot: ['###'] },
  cleanStove: { foot: ONE },
  /** The empty school: a stove gone cold, shelves cleared, a vase someone sees to, and the last book. */
  coldStove: { foot: TWO },
  bareShelf: { foot: TWO },
  leafVase: { foot: ONE },
  oldBook: { foot: TWO },
  directorCrate: { foot: TWO },
  leftCoat: { foot: TWO },
  /** The eve, without a moon: dumplings in a pile and tall grass, and the cushion kept for it. */
  officeDesk: { foot: ['###'] },
  moonOffering: { foot: TWO },
  emptyCushion: { foot: ['.'], flat: true },
} as const satisfies Record<string, PropDef>;

export type PropKey = keyof typeof PROPS;

/** What the scene places itself, never a plan: what the sky lays on the ground, a gate that opens. */
export type SkyKey = 'fieldMoon0' | 'fieldMoon1' | 'gardenGateOpen' | 'snowMelt';
