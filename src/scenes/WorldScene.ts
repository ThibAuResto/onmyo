import { LAST_PAGES, THE_EVE, type GameEndId } from '../../data/gameEnd';
import Phaser from 'phaser';
import {
  TURNS_TO_NOBODY,
  cyclesOf,
  restOf,
  isSheetKey,
  sheetsOf,
  type SheetKey,
} from '../../data/characters';
import { CREATURE_REST, CREATURE_RISE, IDLE, PACES, SPEED, type Pace } from '../../data/gait';
import { CEREMONY } from '../../data/ceremony';
import { isSpeciesId, lightOf, SPECIES, type SpeciesId } from '../../data/combat/creatures';
import { WILD_HINT } from '../../data/combat/wild';
import { isDialogueId, type DialogueId } from '../../data/dialogues';
import {
  DAY_KEYFRAMES,
  HELD_KEYFRAMES,
  MOONLESS_KEYFRAMES,
  FIELD_MOON,
  SHINE,
  SNOW_LIGHT,
  WINDOW_GLOW,
  EYES,
} from '../../data/lighting';
import { isZoneKey, START, ZONES, type ZoneDef, type ZoneKey } from '../../data/maps/zones';
import { isDry, wornIn } from '../../data/seasons';
import { SLIP, SLIP_WAYS, type SlipWay } from '../../data/slip';
import { TOMORROW } from '../../data/tomorrow';
import { RAIN } from '../../data/rain';
import { NAMED_PARTS, PLACE_NAMES } from '../../data/places';
import { ATLAS, firesIn, layZone } from '../story/layZone';
import { propId, type Scenery, type Terrain } from '../core/world/scenery';
import { springsIn } from '../core/world/steam';
import { attendantsAfter } from '../core/ceremony/ceremony';
import type { ActionReader } from '../core/input/actions';
import { isPlainDay, lightAt, type DayClock, under } from '../core/lighting/dayCycle';
import type { Lantern, LanternLook } from '../core/lighting/lanterns';
import { Follower } from '../core/movement/Follower';
import { GridMover } from '../core/movement/GridMover';
import {
  frameTiles,
  STEP,
  tilesApart,
  type Direction,
  type TilePoint,
  type Walker as TileWalker,
} from '../core/movement/Walker';
import { GestureRun, type GestureResult } from '../core/combat/GestureRun';
import { chooseOpening, type Hold } from '../core/world/opening';
import { pickHideout } from '../core/world/wildState';
import {
  arrival,
  doorAt,
  npcAt,
  parseHideouts,
  parseWilds,
  wildAt,
  inArea,
  type Hideout,
  type WildSpot,
  opposite,
  parseDoors,
  parseMarks,
  parseNpcs,
  parseSpawns,
  tileInFront,
  type Door,
  type TileArea,
} from '../core/world/zone';
import type { TrackId } from '../../data/music/tracks';
import { hushMusic, musicLevel, wantMusic } from '../audio/music';
import { VALLEY } from '../../data/valley';
import { birdsong, nextBird, valleyTrack } from '../core/world/valley';
import { moonIn, moonPools, type MoonPool } from '../core/world/moons';
import { STEP_SOUNDS } from '../../data/audio/sfx';
import { playSfx } from '../audio/playSfx';
import { SPELL_EFFECT } from '../../data/combat/spellEffects';
import { ACCENTS } from '../../data/ui/washi';
import { DEPARTURE } from '../../data/departure';
import { spellFrame, type SpellLook } from '../core/combat/spellEffect';
import { wayNow } from '../story/wayNow';
import { REVEAL, type Foot } from '../../data/traces';
import { printShown, printsOf, reachedByInk, revealReady, type Print } from '../core/world/traces';
import { musicFor } from '../core/audio/musicFor';
import { actionsOf, isTouched } from '../input/installInput';
import { dayClockOf } from '../lighting/installDayClock';
import { CHOSEN, CLIMAXES, climaxOf, type ClimaxDef, type ClimaxId } from '../../data/climax';
import { DUELS, duelOf, type DuelId } from '../../data/duels';
import { DREAM, DREAM_LIGHT } from '../../data/dream';
import { LEADS, type LeadDef } from '../../data/lead';
import { DreamMoon } from './DreamMoon';
import { Embers } from './Embers';
import { LIGHT } from '../../data/light';
import { learnedDialogue, lessonOf, LESSONS, type LessonId } from '../../data/lessons';
import {
  EXAMS,
  examOf,
  examRequired,
  YEAR_ENDS,
  type YearEndId,
  notReadyDialogue,
  type ExamDef,
  type ExamId,
} from '../../data/exams';
import { homeName } from '../story/whereabouts';
import { examGaps } from '../core/story/exam';
import { ledBy } from '../core/story/lead';
import {
  BED,
  DETOURS,
  HAND_LANTERN,
  LANTERN_HEIGHT,
  NIGHT_STEPS,
  REVEAL_HINTS,
  COMPANIONS,
  LIGHT_HINTS,
  RAIN_STEPS,
  SNOW_STEPS,
  type EveningDef,
  CAST,
  SKIPS,
  SOUGHT,
  type BeatId,
  type CompanionDef,
  type SpotDef,
  type StepId,
  type StoryDuel,
  type TimeSkip,
  type Casting,
  type Exchange,
  type Told,
  type Walk,
  TYPES_TEACHING,
  isBeatId,
  type YearDef,
} from '../../data/story';
import {
  heldAt,
  heldBack,
  filedBehind,
  mistIn,
  barriersIn,
  castIn,
  gardenNow,
  gardenZone,
  companionOf,
  hasStrayed,
  crowdIn,
  tracesIn,
  tellingOf,
  objectiveOf,
  sceneAsked,
  sceneMet,
  sceneIn,
  sceneLit,
  sceneOn,
  isAway,
  rainsSince,
  lagsNow,
  seasonNow,
  skyHour,
  type SceneCue,
  spotAt,
  spotsIn,
  stepOf,
  storyDuelOf,
  toldNow,
  keptNow,
  trackNow,
  eveningAt,
} from '../story/storyNow';
import { TRIAL_KEY } from '../save/trial';
import type { StoryEnding } from '../core/combat/model';
import { gameRecap, yearRecap } from '../story/yearRecap';
import {
  INTERLUDE_END,
  INTERLUDE_SCENE,
  type InterludePage,
  type InterludeStart,
} from './InterludeScene';
import { BATTLE_SCENE, type BattleEnd, type BattleLaunch, type BattleStart } from './BattleScene';
import { autoSaveOf } from '../save/installSave';
import {
  DIALOGUE_END,
  DIALOGUE_SCENE,
  type DialogueScene,
  type DialogueStart,
} from './DialogueScene';
import { progressOf } from '../progress/installProgress';
import { ShrineCeremony, type Actor, type CeremonyStage } from './ShrineCeremony';
import { lanternHand, playerSheet } from '../../data/player';
import { hexNumber } from '../core/art/pixels';
import { groundKey, mapKey, SCENERY, zoneFiles } from '../story/files';
import { openTitle } from './home';
import { MISSION_HEARD, PROMPT_SCENE, WORLD_SCENE } from './keys';
import { loadFiles } from './loadFiles';
import { type Prompt, type Spell, type PromptScene } from './PromptScene';
import type { ActId } from '../../data/acts';
import { NIGHT_HOUR, PARTY } from '../../data/year1';
import { ACTS } from './acts';
import type { ActStage, Companion, Resident, Standing, ZoneNpc } from './acts/stage';
import {
  cellOf,
  centreOf,
  facingTo,
  frameAt,
  ROOM_DARK_DEPTH,
  SHEET_COLUMN,
  stand,
} from './sheets';
import { Slip } from '../core/world/slip';
import { Akari } from './Akari';
import { RoomDark } from './RoomDark';
import { Fret } from './Fret';
import { AirSky } from './AirSky';
import { addEffectSprite, playEffect, preloadEffects } from './effects';
import { HanabiSky } from './HanabiSky';
import { CrowdSight } from './CrowdSight';
import { MistSky } from './MistSky';
import { SteamSky } from './SteamSky';
import { STEAM } from '../../data/steam';
import { WeatherSky } from './WeatherSky';
import { drawInk, drawPrint, paintDabs } from './spellArt';
import { drawHandLantern, drawSpot } from './storyArt';
import { SIDE_MENU_SCENE, type SideMenuCall } from './SideMenuScene';
import { DARK_TINT } from '../../data/combat/darkness';
import { watching } from '../core/vigil/vigil';
import { mouseOf } from '../input/installMouse';
import { watchIn } from '../story/vigilNow';
import { POSTS_SCENE, type PostsScene } from './PostsScene';
import { TEAM_SCENE } from './TeamScene';
import { TYPES_SCENE } from './TypesScene';
import { PARTS } from '../../data/crowds';
import { GARDEN } from '../../data/garden';
import { roam } from '../core/garden/roam';
import { fitWorldCamera, onScreenResize, snapToArt, TILE } from './screen';
import { emitZoneChange } from './gameEvents';
import { preloadWashi } from './washi';
import { KNOT } from '../../data/knots';
import { Knot } from '../core/world/knot';
import { KnotView } from './KnotView';
import { pathLength, pointAlong, type Point } from '../core/movement/path';

/** Length of each half of a door transition (fade out, then fade in), in ms. */
const FADE_MS = 250;
/** How many times the ranks saw the player, kept from one try to the next. */
const SEEN = 'slip.seen';
/** White flash on the map when a fight starts, before its fade to black, in ms. */
const FIGHT_FLASH_MS = 200;
/** How far below the player the picture goes, in tiles, when a climax is met from afar. */
const MEET_LOOK = 3.4;
/** The slow fade to black after the year's last scene, before the time skip, in ms. */
const YEAR_END_FADE_MS = 1500;
/**
 * Lantern height over the ground, as a share of its radius. Our art has no
 * normal maps (flat ground): a higher light spreads a wider, softer pool.
 */
const DIRECTIONS: readonly Direction[] = ['up', 'down', 'left', 'right'];

/** Anything that walks the grid: where it stands, where it looks, whether it walks. */
interface Walker {
  readonly position: TilePoint;
  readonly facing: Direction;
  readonly moving: boolean;
}

/** Anything the scene's lights may shine on. */
type Lightable = Phaser.GameObjects.GameObject & { setLighting(enable: boolean): unknown };

/** Which zone the scene shows, and where the player appears in it. */
interface ZoneEntry {
  zone: ZoneKey;
  spawn: string;
  /** True when arriving through a door, false on a fresh start. */
  viaDoor: boolean;
}

/** Someone in the water: how much of them it hides, in px, and the rings round them (width, alpha). */
const WADING = {
  knees: 10,
  ripple: [
    [20, 0.8],
    [32, 0.4],
  ],
} as const;

/** A print Arawa may show, and how far it is from the caster, in world px. */
interface Shown {
  readonly foot: Foot;
  readonly name: string;
  readonly print: Print;
  readonly distance: number;
}

/**
 * One zone from Tiled (outdoor, a house…): the player walks it tile by tile,
 * the shiki follows, the camera too. A door restarts the scene on another zone.
 */
export class WorldScene extends Phaser.Scene {
  private actions!: ActionReader;
  private mover!: GridMover;
  private follower!: Follower;
  /** How the shiki drags behind this year, or null; and how long nobody has walked, in ms. */
  private lags: NonNullable<YearDef['lags']> | null = null;
  private stoodMs = 0;
  /** The heads of those in rank, while the story has the player pass between them; a step just begun. */
  private slip: Slip | null = null;
  private slipWay: SlipWay | null = null;
  private stepBegun = false;
  /** Eyes in the dark, drawn again each frame. */
  private eyes: Phaser.GameObjects.Graphics | null = null;
  /** Who an act of the story keeps on the map for the next one, by name. */
  private actActors = new Map<string, Actor>();
  /** Who walks behind the shiki during this step (data/story.ts), if anyone. */
  private companion: Companion | null = null;
  /** The clock of the key events, as this frame began. */
  private now = 0;
  /** The knot being untied (data/knots.ts), and what happens once it is, or is let go. */
  private knot: {
    readonly knot: Knot;
    readonly view: KnotView;
    /** Nothing is read until then, in ms. */
    waitMs: number;
    readonly done: (open: boolean) => void;
    /** Whoever wears it is startled: pulled the wrong way, it is let go at once. */
    readonly startles: (() => void) | undefined;
    startled?: boolean;
    /** What each loop says as it is let go: nothing is read meanwhile. */
    readonly told?: (loop: number) => Promise<void>;
    telling?: boolean;
  } | null = null;
  /** The gesture an act waits for (data/guardWalk.ts). */
  private gesture: {
    readonly run: GestureRun;
    readonly label: string;
    readonly draw: (ms: number, heldMs: number) => void;
    readonly done: (result: GestureResult) => void;
  } | null = null;
  /** How far everyone still is from their tile as they step back, in tiles. */
  private lag: TilePoint | null = null;
  /** False once an act says its scene waits to be played again. */
  private sceneOver = true;
  /** An act has it lie down: it follows nobody until the next zone. */
  private shikiRests = false;
  /** Over their head as they lose sight of the player. */
  private fret: Fret | null = null;
  /** Who walks in file behind them, each after the one before. */
  private train: readonly Companion[] = [];
  private player!: Phaser.GameObjects.Sprite;
  private shiki!: Phaser.GameObjects.Sprite;
  private entry!: ZoneEntry;
  /**
   * What holds the player: a door taken (until the scene restarts), a dialogue,
   * a fight (until the world is back) or the menu. One at a time.
   */
  private hold: Hold = 'free';
  /** What the story asks, as last told: the menu says it too. */
  private asked: SideMenuCall['objective'] = null;
  private npcs: ZoneNpc[] = [];
  /** Everyone the map's own plan has, before the story moves them. */
  private planned: readonly ZoneNpc[] = [];
  /** The step moved on since they were placed: they are placed again once the player is free (#417). */
  private castStale = false;
  /** How fast the player goes, and whoever follows them. */
  private pace: Pace = 'walk';
  private npcSprites = new Map<ZoneNpc, Phaser.GameObjects.Sprite>();
  /** Everyone who breathes when they stand, and how far ahead of the others, in ms. */
  private idlers = new Map<Phaser.GameObjects.Sprite, number>();
  /**
   * Wild creatures still standing in this zone, where they stand now: a hurt
   * one where it fled to (#115). A captured one leaves the map for good (#174).
   */
  private wilds: WildSpot[] = [];
  private doors: readonly Door[] = [];
  /** Empty rows over each head, by sheet and frame. */
  private readonly headRooms = new Map<string, number>();
  /** The creatures that shine, each with its light. */
  private readonly shining = new Set<{
    readonly sprite: Phaser.GameObjects.Sprite;
    readonly light: Phaser.GameObjects.Light;
    readonly look: LanternLook;
    readonly from: number;
  }>();
  /** Each wild creature's sprite, by name. */
  private wildSprites = new Map<string, Phaser.GameObjects.Sprite>();
  /** The creatures out of the team, in the walled garden (#219). */
  private residents: Resident[] = [];
  /** Something is drawn over that tile, such as a tree's leaves. */
  private isCovered: (x: number, y: number) => boolean = () => false;
  /** Where wild creatures may hide once fled, and each one's usual tile, by name. */
  private hideouts: Hideout[] = [];
  private homes = new Map<string, TilePoint>();
  /** The hint of each hurt wild creature, by name: it rustles, and tracks lie around it. */
  private hints = new Map<
    string,
    { rustle: Phaser.Time.TimerEvent; tracks: Phaser.GameObjects.Graphics; baseX: number }
  >();
  /** Outdoors only: the clock that tints the zone, and each lantern with its light. */
  private clock: DayClock | null = null;
  /** What the zone's ground is made of. */
  private ground: Scenery | null = null;
  /** What each prop of the map is drawn with, and those that shut a way: by `propId`. */
  private standingArt = new Map<string, Phaser.GameObjects.GameObject[]>();
  private barriers: string[] = [];
  /** The leaves of the walled garden's gates, when they are shut. */
  private gates: Phaser.GameObjects.Image[] = [];
  /** The spell of a lesson, over the creature it is tried on. */
  private spell: {
    look: SpellLook;
    from: Point;
    behind: Phaser.GameObjects.Graphics;
    front: Phaser.GameObjects.Graphics;
    ms: number;
  } | null = null;
  /** The lesson's creature does not tremble any more. */
  private soothed = false;
  /** Arawa's ink on the ground, and since when it runs; null when nothing shows (#296). */
  private ink: {
    art: Phaser.GameObjects.Graphics;
    ms: number;
    from: Point;
    prints: Shown[];
    /** Whether it reaches any of them. */
    found: boolean;
  } | null = null;
  /** The spell was asked for in the middle of a step: cast as it ends. */
  private casting = false;
  /** The light through the day: darker nights in a year without a moon. */
  private sky = DAY_KEYFRAMES;
  /** The moon lying in each flooded field, at night. */
  private moons: { pool: MoonPool; image: Phaser.GameObjects.Image }[] = [];
  private lanterns: { lantern: Lantern; light: Phaser.GameObjects.Light }[] = [];
  /** What the hour lights, and whether it does now: not in broad daylight. */
  private lit = new Set<Lightable>();
  /** The place is told as it was, until the map comes again: no new step shows meanwhile. */
  private leaving = false;
  private dark = false;
  /** Lit windows and lanterns, unlit by the hour: they shine by themselves. */
  private glows: Phaser.GameObjects.Image[] = [];
  /** How much the lanterns burn at this hour, from 0 to 1. */
  private night = 0;
  /** The fires that burn, day and night. */
  private fires: Phaser.GameObjects.Sprite[] = [];
  /** The shiki's sheet, or null before the ceremony hands one over: nobody follows yet. */
  private playerSheet!: SheetKey;
  private shikiSheet: SheetKey | null = null;
  /** On the shrine, before the player has a house: the ceremony that plays there. */
  private ceremony: ShrineCeremony | null = null;
  /** The lanterns' brightness on top of the hour's: the ceremony's gust blows them out. */
  private lanternLevel = 1;
  /** What share of the lights the ground of the zone takes: less on the snow. */
  private groundLight = 1;
  /** The step of the story the player is on (data/story.ts), worked out again each frame. */
  private step: StepId | null = null;
  /** The points and areas of the map's `story` layer, by name. */
  private storyPlaces = new Map<string, TileArea>();
  /** What there is to look at now, how it shows on the ground, and the glint over it. */
  private spots: ReturnType<typeof spotsIn> = [];
  private spotArt: Phaser.GameObjects.Graphics | null = null;
  private glint: Phaser.GameObjects.Graphics | null = null;
  /**
   * The year's last evening, the party then the call (#278): from the first map
   * shown after the exam, not while the examiner still speaks. So does any step
   * with an hour of its own (data/story.ts).
   */
  private evening: EveningDef | null = null;
  /** The fireworks of the party; null the rest of the year. */
  private hanabi: HanabiSky | null = null;
  /** The first snow, or the rain; null when none falls. */
  private weather: WeatherSky | null = null;
  /** The mist of year 3; null where none lies. */
  private mist: MistSky | null = null;
  private crowd: CrowdSight | null = null;
  /** Walking between people who step aside. */
  private amongThem = false;
  /** The tiles its ranks stand on. */
  private crowded: ReadonlySet<string> = new Set();
  private steam: SteamSky | null = null;
  /** Until a bird of the valley sings, in ms. */
  private birdIn = 0;
  /** Petals, leaves and fireflies; null indoors. */
  private air: AirSky | null = null;
  /** The lantern the player carries on the story's nights, and its light: outdoors only. */
  private hand: { art: Phaser.GameObjects.Graphics; light: Phaser.GameObjects.Light } | null = null;
  /** Akari, outdoors once known: its stroke and its glow, and how lit it is, from 0 to 1. */
  private akari: Akari | null = null;
  /** Indoors without a fire: what Akari opens in the dark, or null. */
  private roomDark: RoomDark | null = null;
  /** True once the player has walked: the walking keys need no reminder any more. */
  private walked = false;
  private isBlocked: (x: number, y: number) => boolean = () => false;

  constructor() {
    super(WORLD_SCENE);
  }

  /** Phaser passes `{}` on the first start (the saved place), the next zone on a restart. */
  init(data: Partial<ZoneEntry>): void {
    const saved = autoSaveOf(this).place;
    const { zone = saved.zone, spawn = saved.spawn, viaDoor = false } = data;
    this.entry = { zone, spawn, viaDoor };
    this.hold = 'free';
    this.asked = null;
    this.shikiRests = false;
    this.played = null;
    hushMusic(this, 1);
    this.npcSprites = new Map();
    this.idlers = new Map();
    this.wilds = [];
    this.knot = null;
    this.gesture = null;
    this.lag = null;
    this.wildSprites = new Map();
    this.shining.clear();
    this.residents = [];
    this.gates = [];
    this.actActors = new Map();
    this.ink = null;
    this.casting = false;
    this.spell = null;
    this.soothed = progressOf(this).knows('heal');
    this.hideouts = [];
    this.homes = new Map();
    this.hints = new Map();
    this.clock = null;
    this.lanterns = [];
    this.lit = new Set();
    this.dark = false;
    this.glows = [];
    this.fires = [];
    this.night = 0;
    this.standingArt = new Map();
    this.ceremony = null;
    this.lanternLevel = 1;
    this.groundLight = 1;
    this.step = null;
    this.leaving = false;
    this.spots = [];
    this.spotArt = null;
    this.glint = null;
    this.hand = null;
    this.akari = null;
    this.roomDark = null;
    this.hanabi = null;
    this.weather = null;
    this.mist = null;
    this.crowd = null;
    this.amongThem = false;
    this.crowded = new Set();
    this.air = null;
    this.steam = null;
    this.companion = null;
    this.train = [];
  }

  preload(): void {
    // The interface fonts come with the first zone, not on the first dialogue or fight.
    // Also reports any file that fails to load.
    preloadWashi(this);
    loadFiles(this, zoneFiles(this.entry.zone, progressOf(this)));
    preloadEffects(this, firesIn(this.entry.zone, progressOf(this)));
  }

  create(): void {
    this.actions = actionsOf(this);
    const { zone, spawn: spawnName, viaDoor } = this.entry;
    const map = this.make.tilemap({ key: mapKey(zone) });

    const progress = progressOf(this);
    this.step = stepOf(progress);
    this.evening = eveningAt(this.step);
    hushMusic(this, this.evening?.level ?? 1);
    const { evening } = this;
    const inCourt = zone === PARTY.zone;
    if (evening?.lanterns !== undefined) this.lanternLevel = evening.lanterns;

    const scenery = layZone(zone, progress);
    this.ground = scenery;
    this.barriers = barriersIn(zone, progress).map((prop) => propId(...prop));
    const drawn = this.showScenery(scenery);
    // Under whoever walks; unlit, it keeps its colour whatever the ambient.
    const season = seasonNow(progress);
    const moonless = isDry(season);
    this.sky =
      season === 'heldAutumn' ? HELD_KEYFRAMES : moonless ? MOONLESS_KEYFRAMES : DAY_KEYFRAMES;
    const mirrors: readonly Terrain[] = moonless
      ? []
      : evening?.moon === true
        ? ['paddy', 'pond']
        : ['paddy'];
    this.moons = moonPools(scenery, mirrors).map((pool) => ({
      pool,
      image: this.add.image(0, 0, SCENERY, FIELD_MOON.frames[0]).setDepth(-0.5),
    }));

    this.npcs = parseNpcs(objectsOf(map, 'npcs'), TILE, {
      isSheet: isSheetKey,
      isDialogue: isDialogueId,
    });
    this.wilds = parseWilds(objectsOf(map, 'wilds'), TILE);
    for (const { name, species, since } of this.wilds) {
      if (!isSpeciesId(species)) throw new Error(`Wild "${name}" has unknown species`);
      if (since !== null && !isBeatId(since)) throw new Error(`Wild "${name}" since "${since}"`);
    }
    this.hideouts = parseHideouts(objectsOf(map, 'hideouts'), TILE);
    for (const hideout of this.hideouts) {
      if (!this.wilds.some((w) => w.name === hideout.wild)) {
        throw new Error(`Hideout "${hideout.name}" is for unknown wild "${hideout.wild}"`);
      }
    }
    this.homes = new Map(this.wilds.map((w) => [w.name, w.tile]));
    // A captured creature is gone for good (#174). A hurt one stands where it
    // fled to; one whose hideout is gone, at its usual place.
    const roster = progress.wilds;
    this.wilds = this.wilds.flatMap((wild) => {
      // Nor does any come near so many people, or out in the snow.
      if (evening?.empty === true || (inCourt && evening?.deserted === true)) return [];
      if (roster.isCaptured(zone, wild.name)) return [];
      // Those the story brings are not here yet.
      if (wild.since !== null && isBeatId(wild.since) && !progress.has(wild.since)) return [];
      if (isAway(wild.species, progress)) return [];
      const hideout = roster.of(zone, wild.name)?.hideout;
      const at = this.hideouts.find((h) => h.wild === wild.name && h.name === hideout);
      return [at === undefined ? wild : { ...wild, tile: at.tile }];
    });

    this.storyPlaces = parseMarks(objectsOf(map, 'story'), TILE);
    this.planned = this.npcs;
    this.castStale = false;
    this.npcs = this.castNow();
    // An NPC or a wild creature stands on its tile: nobody walks through.
    const isBlocked = (x: number, y: number): boolean =>
      this.ground?.blocks(x, y) !== false ||
      npcAt(this.npcs, { x, y }) !== null ||
      wildAt(this.wilds, { x, y }) !== null ||
      this.crowded.has(`${x},${y}`);
    this.isBlocked = isBlocked;
    this.isCovered = scenery.hides;

    const doors = parseDoors(objectsOf(map, 'doors'), TILE);
    this.doors = doors;
    const spawns = parseSpawns(objectsOf(map, 'spawns'), TILE);
    const spawn = spawns.get(spawnName);
    // Doors and saves only name spawns the map has: the tests and the save parser check it.
    if (spawn === undefined) {
      throw new Error(`Zone "${zone}" has no "${spawnName}" point in its "spawns" layer`);
    }
    // Through a door, or reloaded at one, the shiki comes in right behind;
    // on a new game it has its own spawn point, or starts under the player.
    const placed =
      viaDoor || spawnName !== START.spawn
        ? arrival(spawn, isBlocked)
        : { player: spawn.tile, shiki: spawns.get('shiki')?.tile ?? spawn.tile };

    this.lags = lagsNow(progress);
    this.stoodMs = 0;
    this.slip = null;
    this.stepBegun = false;
    this.follower = new Follower({
      tileX: placed.shiki.x,
      tileY: placed.shiki.y,
      facing: spawn.facing,
      gap: this.lags?.gap ?? 0,
      onStepStart: (from) => this.companion?.follower.follow(from),
    });
    this.mover = new GridMover({
      tileX: placed.player.x,
      tileY: placed.player.y,
      facing: spawn.facing,
      isBlocked: (x, y) => isBlocked(x, y) || this.lostAt(y),
      // The shiki walks only where the player walked: no wall in its way.
      onStepStart: (from) => {
        this.follower.follow(from);
        this.stepBegun = true;
      },
      onStepEnd: (tile) => {
        const door = doorAt(doors, tile);
        const underfoot = STEP_SOUNDS[scenery.terrain(tile.x, tile.y)];
        // At a run, a foot lands on every other tile or so.
        const landed = this.pace === 'walk' || (tile.x + tile.y) % 2 === 0;
        if (underfoot !== undefined && landed) playSfx(this, underfoot);
        // No way out during the ceremony: it leads the player out itself.
        if (door !== null && this.ceremony === null) {
          const held = heldBack(this.entry.zone, door.to, progressOf(this));
          if (held !== null) {
            void this.holdBack(held);
            return true;
          }
        }
        const heldHere = heldAt(this.entry.zone, this.storyPlaces, tile, progressOf(this));
        if (heldHere !== null) {
          void this.holdBack(heldHere);
          return true;
        }
        const scene = sceneOn(this.entry.zone, this.storyPlaces, tile, progressOf(this));
        if (scene !== null) {
          void this.playScene('step', scene);
          return true;
        }
        if (this.shedsOn(tile)) return true;
        if (this.meetsAt(tile)) return true;
        // What waits on the way comes before the door at its end.
        if (door !== null && this.ceremony === null) {
          this.leaveThrough(door);
          return true;
        }
        // An act of the ceremony stops the player where it starts.
        return this.ceremony?.stepOn(tile) ?? false;
      },
    });

    // Every sheet on the map may walk: the player, any shiki, the ceremony's rival.
    for (const key of sheetsOf(progress.year)) this.createWalkAnimations(key);
    const shiki = progress.shiki === null ? null : SPECIES[progress.shiki].sheet;
    const asShiki = this.asShiki();
    this.playerSheet = asShiki && shiki !== null ? shiki : playerSheet(progress.avatar);
    this.shikiSheet = asShiki ? null : shiki;
    for (const npc of this.npcs) {
      const { x, y } = npc.tile;
      const sprite = this.addCharacter(npc.sheet, x * TILE + TILE / 2, y * TILE + TILE / 2);
      sprite.setFrame(SHEET_COLUMN[npc.facing]).setDepth(sprite.y);
      this.wade(sprite, npc.tile);
      if (npc.dark === true) sprite.setTint(DARK_TINT);
      this.npcSprites.set(npc, sprite);
    }
    for (const wild of this.wilds) {
      if (!isSpeciesId(wild.species)) continue;
      const { x, y } = wild.tile;
      const sheet = SPECIES[wild.species].sheet;
      const sprite = this.add.sprite(x * TILE + TILE / 2, y * TILE + TILE / 2, sheet);
      sprite.setFrame(SHEET_COLUMN[wild.facing]).setDepth(sprite.y);
      this.idles(sprite);
      this.wildSprites.set(wild.name, sprite);
    }
    this.shiki = this.add.sprite(0, 0, this.shikiSheet ?? this.playerSheet, SHEET_COLUMN.down);
    this.shiki.setVisible(this.shikiSheet !== null && !hasStrayed(progress));
    this.idles(this.shiki);
    this.player = this.addCharacter(this.playerSheet, 0, 0);
    if (this.shikiSheet !== null) this.show(this.shiki, this.shikiSheet, this.follower);
    this.show(this.player, this.playerSheet, this.mover);

    const lit = [
      ...drawn,
      ...this.npcSprites.values(),
      ...this.wildSprites.values(),
      this.shiki,
      this.player,
    ];
    this.setUpLighting(scenery.lights, lit, map);
    for (const { name, species } of this.wilds) {
      const sprite = this.wildSprites.get(name);
      if (sprite !== undefined && isSpeciesId(species)) this.shine(sprite, species);
    }
    this.eyes = this.add.graphics();
    this.spotArt = this.add.graphics();
    this.light(this.spotArt);
    this.glint = this.add.graphics();
    // Two steps, not a slide: it blinks like the pixel art it is drawn in.
    this.tweens.add({
      targets: this.glint,
      alpha: 0.2,
      duration: 600,
      ease: 'Stepped',
      yoyo: true,
      repeat: -1,
    });
    this.showSpots();
    this.joinCompanion(spawn.facing);
    this.fret = this.led() ? new Fret(this) : null;
    if (inCourt && evening?.fireworks === true) this.hanabi = new HanabiSky(this);
    if (ZONES[zone].outdoors) {
      const falls = this.fallsNow();
      if (falls !== null) this.weather = new WeatherSky(this, falls);
      const worn = wornIn(zone, seasonNow(progress));
      this.air = new AirSky(this, zone, worn);
      if (worn === 'winter') this.groundLight = SNOW_LIGHT;
      this.light(this.air.drifting);
      const springs = springsIn(scenery);
      if (springs.length > 0) {
        const { climax, ending, share } = STEAM.cooled;
        const cooled = progress.endingOf(climax) === ending;
        this.steam = new SteamSky(this, springs, cooled ? { ...STEAM, share } : STEAM);
        this.light(this.steam.drawn);
      }
    }
    this.layMist();
    this.gatherCrowd();
    if (zone === DREAM) new DreamMoon(this);
    if (zone === gardenZone(progressOf(this))) {
      this.fillGarden();
      this.time.addEvent({ delay: GARDEN.restMs, loop: true, callback: () => this.stirGarden() });
    }
    for (const wild of this.wilds) {
      if (progressOf(this).wilds.of(zone, wild.name) !== null) this.showHint(wild);
    }

    const camera = this.cameras.main;
    onScreenResize(this, (layout) => fitWorldCamera(camera, layout));
    camera.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    // The player stands on whole world pixels: the camera scrolls by whole ones too.
    camera.startFollow(this.player, true);

    // One for the whole game: it stays up from zone to zone.
    if (!this.scene.isActive(PROMPT_SCENE)) this.scene.launch(PROMPT_SCENE);

    // Out of the title's dark, or through a door.
    camera.fadeIn(FADE_MS);
    if (viaDoor) {
      emitZoneChange(this.game, { zone, spawn: spawnName });
    }

    if (zone === CEREMONY.zone && progress.house === null) {
      const marks = parseMarks(objectsOf(map, 'ceremony'), TILE);
      this.ceremony = new ShrineCeremony(this.ceremonyStage(), marks, progress, dayClockOf(this));
    }
    // A slot this game cannot read is never written over (#63): the player
    // hears it first, on the menu, then the ceremony starts once it closes.
    const begin = (): void => {
      this.ceremony?.start();
      if (this.registry.get(TRIAL_KEY) === 'machiyoi') void this.tryAsked();
      else void this.playScene();
    };
    if (autoSaveOf(this).notice() !== null) this.openMenu(begin);
    else begin();
  }

  override update(time: number, delta: number): void {
    this.now = time;
    this.playGesture();
    this.playKnot(delta);
    this.pace = this.hold === 'free' && this.actions.isDown('run') ? 'run' : 'walk';
    // Among those who step aside, one goes slowly.
    if (this.amongThem) this.pace = 'walk';
    const tiles = frameTiles(delta, SPEED[this.pace]) * (this.amongThem ? PARTS.pace : 1);
    // Player first: its new step feeds the shiki's trail this same frame.
    this.mover.update(tiles, this.hold === 'free' && !this.casting ? this.heldDirection() : null);
    this.follower.update(tiles);
    const led = this.led();
    this.companion?.follower.update(led ? frameTiles(delta, led.pace) : tiles);
    for (const { follower } of this.train) follower.update(tiles);
    // Another tab took the slot (#162), or a write failed (#172): said as soon as the player is free.
    if (this.hold === 'free' && !this.mover.moving && autoSaveOf(this).notice() !== null) {
      this.openMenu();
    }
    // After the step: reaching a door this frame holds the player already.
    this.openWindow();
    const frets = this.hold === 'free' && led !== null && this.leads(led);
    this.fret?.update(delta, frets ? (this.companion?.sprite ?? null) : null);
    if (this.mover.moving) this.walked = true;
    const step = stepOf(progressOf(this));
    // About to be laid out anew: until then, it is still that night.
    if (step !== this.step && !this.leaving) {
      this.step = step;
      // Only what an evening turns into: the one to come waits for the next map.
      if (this.evening !== null) this.evening = eveningAt(step) ?? this.evening;
      this.openWays();
      this.layMist();
      this.gatherCrowd();
      this.showSpots();
      this.joinCompanion(this.mover.facing);
      this.castStale = true;
    }
    if (this.castStale && this.hold === 'free' && !this.mover.moving && !this.casting)
      this.recast();
    const prompts = this.scene.get<PromptScene>(PROMPT_SCENE);
    const prompt = this.promptNow();
    prompts.show(prompt);
    prompts.spells(
      [this.arawaNow(), this.akariNow(), this.menuNow(prompt)].filter((spell) => spell !== null),
    );
    const note =
      frets && led !== null ? { key: led.wait, params: {} } : objectiveOf(progressOf(this));
    this.asked = note;
    prompts.note(this.hold === 'free' ? note : null);
    if (this.hold === 'free' && !frets) this.tellMission(note?.key ?? null);
    if (autoSaveOf(this).takeWritten()) prompts.saved();
    prompts.where(this.hold === 'free' ? this.placeNow() : null);
    this.stoodMs = this.mover.moving || this.follower.moving ? 0 : this.stoodMs + delta;
    if (this.shikiSheet !== null && !this.shikiRests)
      this.show(this.shiki, this.shikiPose(this.shikiSheet), this.follower);
    for (const { npc, sprite, follower, embers } of this.group()) {
      this.show(sprite, npc.sheet, follower, led ? 'walk' : this.pace);
      embers?.update(time, follower.facing);
    }
    this.show(this.player, this.playerSheet, this.mover);
    this.breathe();
    this.shedLight(delta);
    this.applyDaylight();
    this.drawEyes();
    this.runInk(delta);
    this.runSpell(delta);
    // None once the moon is veiled.
    this.hanabi?.update(delta, eveningAt(this.step)?.fireworks === true);
    this.mist?.update(delta);
    this.crowd?.update(delta);
    this.amongThem =
      this.crowd?.part(
        [this.player, ...this.group().map(({ sprite }) => sprite)],
        this.mover.facing,
        delta,
      ) ?? false;
    this.passBetween(delta);
    this.weather?.update(delta, this.fallsNow() === this.weather.kind);
    this.steam?.update(delta);
    this.air?.update(delta, this.firefliesNow());
    if (this.entry.zone === VALLEY.zone) this.hearValley(delta);
    // A scene that plays has the music in hand: a silence of its own lasts.
    else if (this.hold !== 'talking') this.hearFrom(this.evening?.level ?? 1, delta);
    // Through the flash and the fade before a fight, its own track stays asked for.
    if (this.hold !== 'fighting') wantMusic(this, trackNow(this.musicNow(), progressOf(this)));
    // A creature back to full HP gives no more hint.
    const hurt = progressOf(this).wilds;
    for (const name of this.hints.keys()) {
      if (hurt.of(this.entry.zone, name) === null) this.clearHint(name);
    }
  }

  /**
   * Outdoors, the day cycle tints the zone and its lanterns light up at night.
   * Indoors, no lights at all: the art shows as drawn, at no GPU cost.
   */
  private setUpLighting(
    lanterns: readonly Lantern[],
    lit: readonly Lightable[],
    room: Phaser.Tilemaps.Tilemap,
  ): void {
    if (!ZONES[this.entry.zone].outdoors) {
      // The manager outlives a scene restart: a door from outdoors leaves it on.
      this.lights.disable();
      const { byAkari } = this.evening ?? {};
      const own: ZoneDef = ZONES[this.entry.zone];
      const dark = own.dark ?? this.evening?.dark;
      if (dark !== undefined && byAkari === true) {
        this.roomDark = new RoomDark(this, dark, room.widthInPixels, room.heightInPixels);
        this.akari = new Akari(this, progressOf(this).lit);
      } else if (dark !== undefined)
        this.add
          .rectangle(0, 0, room.widthInPixels, room.heightInPixels, hexNumber(dark))
          .setOrigin(0)
          .setDepth(ROOM_DARK_DEPTH)
          .setBlendMode(Phaser.BlendModes.MULTIPLY);
      return;
    }
    this.lights.enable();
    for (const object of lit) this.light(object);
    this.clock = dayClockOf(this);
    this.lanterns = lanterns.map((lantern) => ({
      lantern,
      light: this.lights.addLight(
        lantern.x,
        lantern.y,
        lantern.radius,
        lantern.color,
        0,
        lantern.radius * LANTERN_HEIGHT,
      ),
    }));
    const { radius, color } = HAND_LANTERN;
    this.hand = {
      art: this.add.graphics(),
      light: this.lights.addLight(0, 0, radius, color, 0, radius * LANTERN_HEIGHT),
    };
    drawHandLantern(this.hand.art);
    if (!this.asShiki()) this.akari = new Akari(this, progressOf(this).lit);
    this.applyDaylight();
  }

  /** A creature that shines lights what is round it, wherever it goes, until it is gone (docs/bestiary.md). */
  private shine(sprite: Phaser.GameObjects.Sprite, species: SpeciesId): void {
    const look = lightOf(species);
    if (look === null || this.clock === null) return;
    const { radius, color } = look;
    const light = this.lights.addLight(
      sprite.x,
      sprite.y,
      radius,
      color,
      0,
      radius * LANTERN_HEIGHT,
    );
    const shining = { sprite, light, look, from: Math.random() * SHINE.everyMs };
    this.shining.add(shining);
    sprite.once(Phaser.GameObjects.Events.DESTROY, () => {
      this.shining.delete(shining);
      this.lights.removeLight(light);
    });
  }

  /** A sprite standing on the map, facing us, that breathes if it is someone's. */
  private addCharacter(sheet: SheetKey, x: number, y: number): Phaser.GameObjects.Sprite {
    const sprite = this.add.sprite(x, y, sheet, SHEET_COLUMN.down);
    stand(sprite, sheet);
    this.idles(sprite);
    return sprite;
  }

  /** From now on it breathes whenever it stands. */
  private idles(sprite: Phaser.GameObjects.Sprite): void {
    this.idlers.set(sprite, Math.random() * IDLE.blinkEveryMs);
    sprite.once(Phaser.GameObjects.Events.DESTROY, () => this.idlers.delete(sprite));
  }

  /** Whoever does not walk breathes and blinks, each in their own time (#329, #333). */
  private breathe(): void {
    for (const [sprite, ahead] of this.idlers) {
      // The sheet it wears now: some change theirs.
      const rowAt = restOf(sprite.texture.key as SheetKey);
      if (rowAt === null || sprite.anims.isPlaying) continue;
      sprite.setFrame(frameAt(cellOf(sprite).column, rowAt(this.time.now + ahead)));
    }
  }

  /** Eyes that shine in the dark, over a sheet that has some (data/lighting.ts). */
  private drawEyes(): void {
    this.eyes?.clear();
    if (!this.dark || this.eyes === null) return;
    const at: Readonly<Partial<Record<string, (typeof EYES.sheets)[keyof typeof EYES.sheets]>>> =
      EYES.sheets;
    for (const object of this.lit) {
      if (!(object instanceof Phaser.GameObjects.Sprite)) continue;
      const eyes = at[object.texture.key];
      if (eyes === undefined) continue;
      const { column, row } = cellOf(object);
      if (row === CREATURE_REST.blink) continue;
      const facing = DIRECTIONS.find((dir) => SHEET_COLUMN[dir] === column);
      // The head goes up a pixel every other step, and with its breath.
      const up = CREATURE_RISE[row] ?? 0;
      const left = object.x - object.displayOriginX;
      const top = object.y - object.displayOriginY - up;
      this.eyes.fillStyle(EYES.color, object.alpha).setDepth(object.depth + 0.1);
      for (const [x, y] of facing === undefined ? [] : eyes[facing])
        this.eyes.fillRect(left + x, top + y, EYES.size, EYES.size);
    }
  }

  /**
   * Outdoors, what the hour lights, until it is destroyed. The light is worked
   * out for each of its pixels: in broad daylight, where it changes nothing,
   * it is off (#280).
   */
  private light(object: Lightable): void {
    if (!ZONES[this.entry.zone].outdoors) return;
    this.lit.add(object);
    object.setLighting(this.dark);
    object.once(Phaser.GameObjects.Events.DESTROY, () => this.lit.delete(object));
  }

  /**
   * The zone as its plan has it (#235): the ground in one piece, then what
   * stands on it, each at its own depth, so one walks behind a roof or a tree.
   * Returns what the day cycle lights.
   */
  private showScenery(scenery: Scenery): Phaser.GameObjects.Image[] {
    const texture = this.textures.get(SCENERY);
    for (const [name, { x, y, width, height }] of Object.entries(ATLAS)) {
      if (!texture.has(name)) texture.add(name, 0, x, y, width, height);
    }
    const ground = this.add
      .image(0, 0, groundKey(this.entry.zone, progressOf(this)))
      .setOrigin(0)
      .setDepth(-1);
    return [
      ground,
      ...scenery.placed.map(({ id, frame, x, y, depth, lit, fire }) => {
        const image = this.add.image(x, y, SCENERY, frame).setOrigin(0).setDepth(depth);
        const parts: Phaser.GameObjects.GameObject[] = [image];
        // No setLighting on it: it keeps its own colour whatever the ambient.
        if (lit !== null) {
          const glow = this.add.image(x, y, SCENERY, lit).setOrigin(0);
          this.glows.push(glow.setDepth(depth + 0.5));
          parts.push(glow);
        }
        // Nor on a fire: it lights itself.
        if (fire !== null) {
          const burning = addEffectSprite(this).setDepth(depth + 0.5);
          playEffect(burning, fire.look, { at: fire });
          this.fires.push(burning);
          parts.push(burning);
        }
        this.standingArt.set(id, parts);
        if (frame === DEPARTURE.gate) {
          this.gates.push(image);
          // The second time, nobody shut them again: one follows.
          const { students, left } = gardenNow(progressOf(this));
          if (students === 'away' || left === true) image.setFrame(DEPARTURE.gateOpen);
        }
        return image;
      }),
    ];
  }

  /** Ambient colour and lantern brightness for the clock's hour. */
  private applyDaylight(): void {
    if (this.clock === null) return;
    const clear = lightAt(this.hourOf(this.clock), this.sky);
    const now = this.weather?.kind === 'rain' ? under(RAIN.sky, clear, this.weather.left) : clear;
    const { lanterns } = now;
    const ambient = this.asShiki() ? DREAM_LIGHT : now.ambient;
    this.night = lanterns;
    const dark = !isPlainDay(now);
    if (dark !== this.dark) {
      this.dark = dark;
      for (const object of this.lit) object.setLighting(dark);
    }
    this.lights.setAmbientColor(ambient);
    if (this.mist !== null) this.mist.ambient = ambient;
    for (const { lantern, light } of this.lanterns) {
      light.intensity = lantern.intensity * lanterns * this.lanternLevel * this.groundLight;
    }
    for (const { sprite, light, look, from } of this.shining) {
      // By slow bursts, never quite out; not a lantern, so the gust leaves it alone.
      const burst = (1 + Math.sin(((this.time.now + from) / SHINE.everyMs) * 2 * Math.PI)) / 2;
      light.setPosition(sprite.x, sprite.y);
      light.intensity = look.intensity * lanterns * (SHINE.least + (1 - SHINE.least) * burst);
    }
    // The windows burn with the lanterns: the ceremony's gust puts both out.
    for (const glow of this.glows) glow.setAlpha(lanterns * this.lanternLevel);
    for (const fire of this.fires) fire.setAlpha(this.lanternLevel);
    this.layMoons(lanterns);
    this.carryLantern();
  }

  /** *Tagoto no tsuki*: a moon in each field, which follows whoever looks at it. */
  private layMoons(night: number): void {
    const turn = Math.floor(this.time.now / FIELD_MOON.rippleMs);
    for (const [i, { pool, image }] of this.moons.entries()) {
      image.setVisible(night > 0).setAlpha(night * FIELD_MOON.alpha);
      if (night === 0) continue;
      const { x, y } = moonIn(pool, { x: this.player.x / TILE, y: this.player.y / TILE });
      image.setPosition(Math.round(x * TILE), Math.round(y * TILE));
      image.setFrame(FIELD_MOON.frames[(turn + i) % 2 === 0 ? 0 : 1]);
    }
  }

  /**
   * The hour outside. The story's own comes first, such as the year's end party;
   * then a zone's fixed hour (the ceremony's night), whatever the clock says.
   */
  private hourOf(clock: { readonly hour: number }): number {
    if (this.evening !== null) return this.evening.hour;
    const { fixedHour }: ZoneDef = ZONES[this.entry.zone];
    if (fixedHour !== undefined) return fixedHour;
    return this.isStoryNight() ? NIGHT_HOUR : skyHour(clock.hour, progressOf(this));
  }

  /** The zone's track at this hour; the year's last evening has its own, indoors too. */
  private musicNow(): TrackId {
    const track = musicFor(this.entry.zone, this.hourOf(dayClockOf(this)));
    // The valley goes silent by itself, whatever the evening.
    if (track === VALLEY.zone) return valleyTrack(this.fromRope()) ?? 'valleyLast';
    return this.played ?? this.evening?.music ?? track;
  }

  /** What a scene plays in place of it, if anything. */
  private played: TrackId | null = null;

  /** How many tiles south of the rope the player is; less than 0 past it. */
  private fromRope(): number {
    const rope = this.storyPlaces.get(VALLEY.rope);
    if (rope === undefined) throw new Error('the valley has no rope');
    return this.mover.tile.y - rope.y;
  }

  /** The music comes nearer, or goes away, on its own. */
  private hearFrom(level: number, deltaMs: number): void {
    const now = musicLevel(this);
    if (now === level) return;
    const step = deltaMs / VALLEY.hushMs;
    hushMusic(this, now < level ? Math.min(level, now + step) : Math.max(level, now - step));
  }

  /** In the valley, the birds; past the rope, neither them nor the music. */
  private hearValley(deltaMs: number): void {
    const away = this.fromRope();
    const { sound, volume } = VALLEY.birds;
    const silent = valleyTrack(away) === null;
    const level = musicLevel(this);
    const next = level + (silent ? -deltaMs : deltaMs) / VALLEY.hushMs;
    if (silent ? level > 0 : level < 1) hushMusic(this, Math.min(1, Math.max(0, next)));
    const rain = this.fallsNow() === null ? 1 : VALLEY.birds.inRain;
    const song = rain * birdsong(away, this.hourOf(dayClockOf(this)));
    if (song === 0) return;
    this.birdIn -= deltaMs;
    if (this.birdIn > 0) return;
    this.birdIn = nextBird(song, Math.random);
    playSfx(this, sound, Phaser.Math.Linear(volume[0], volume[1], Math.random() * song));
  }

  /** A way the story just opened: what shut it goes at once, not on the next visit. */
  private openWays(): void {
    const { zone } = this.entry;
    const progress = progressOf(this);
    const ids = barriersIn(zone, progress).map((prop) => propId(...prop));
    const opened = this.barriers.filter((id) => !ids.includes(id));
    if (opened.length === 0) return;
    this.barriers = ids;
    this.ground = layZone(zone, progress);
    for (const id of opened) {
      const parts = this.standingArt.get(id) ?? [];
      this.glows = this.glows.filter((glow) => !parts.includes(glow));
      this.fires = this.fires.filter((fire) => !parts.includes(fire));
      for (const part of parts) part.destroy();
      this.standingArt.delete(id);
    }
  }

  /** The mist as the step has it: another one, or none any more. */
  private layMist(): void {
    // It is a shader: without WebGL the story goes on in clear air.
    if (this.game.renderer.type !== Phaser.WEBGL) return;
    const def = mistIn(this.entry.zone, progressOf(this));
    if (def === (this.mist?.def ?? null)) return;
    this.mist?.destroy();
    const { width = 0, height = 0 } = this.ground ?? {};
    const size = [width * TILE, height * TILE] as const;
    this.mist = def === null ? null : new MistSky(this, def, this.player, size);
  }

  /** The hundreds of creatures the step brings, or none any more. */
  private gatherCrowd(): void {
    const { zone } = this.entry;
    const def = crowdIn(zone, progressOf(this));
    if (def === (this.crowd?.def ?? null)) return;
    this.crowd?.destroy();
    this.slip = null;
    this.crowded = new Set();
    this.crowd = null;
    if (def === null) return;
    const areas = def.areas
      .map((name) => this.storyPlaces.get(name))
      .filter((a) => a !== undefined);
    const apart = (def.apart ?? []).flatMap((one) => {
      const at = this.storyPlaces.get(one.area);
      return at === undefined ? [] : [{ ...one, tile: { x: at.x, y: at.y } }];
    });
    const crowd = new CrowdSight(this, def, areas, apart, (x, y) => !this.isBlocked(x, y));
    for (const image of crowd.images) this.light(image);
    this.slipWay = SLIP_WAYS.find((way) => way.zone === zone && way.step === this.step) ?? null;
    if (this.slipWay !== null) this.slip = new Slip(SLIP, Number(this.data.get(SEEN) ?? 0));
    this.crowded = new Set(crowd.tiles.map(({ x, y }) => `${x},${y}`));
    this.crowd = crowd;
  }

  private fallsNow(): 'snow' | 'rain' | null {
    if (this.evening?.snowing === true) return 'snow';
    if (rainsSince(progressOf(this))) return 'rain';
    if (this.step === null) return null;
    return SNOW_STEPS.has(this.step) ? 'snow' : RAIN_STEPS.has(this.step) ? 'rain' : null;
  }

  /** How much the fireflies show, from 0 to 1: with the dark, but never while the story has the night. */
  private firefliesNow(): number {
    if (this.ceremony !== null || this.isStoryNight() || this.evening !== null) return 0;
    if (this.fallsNow() !== null) return 0;
    return this.night;
  }

  /** The story's nights: outdoors, by lantern, whatever the clock says (docs/story.md). */
  private isStoryNight(): boolean {
    return this.step !== null && NIGHT_STEPS.has(this.step);
  }

  /** The lantern and its light follow the player's hand; put away by day and at the party. */
  private carryLantern(): void {
    if (this.hand === null) return;
    const { art, light } = this.hand;
    const held = this.isStoryNight();
    art.setVisible(held);
    // One light for both (data/light.ts): the brighter of the two takes it.
    const akari = LIGHT.intensity * (this.akari?.shown ?? 0);
    const lantern = held ? HAND_LANTERN.intensity : 0;
    const { radius, color } = akari > lantern ? LIGHT : HAND_LANTERN;
    light.intensity = Math.max(akari, lantern) * this.groundLight;
    light.radius = radius;
    light.z = radius * LANTERN_HEIGHT;
    light.setColor(color);
    // Put away, it takes no part in the sums.
    light.setVisible(light.intensity > 0);
    light.x = this.player.x;
    light.y = this.player.y;
    if (!held) return;
    const { facing } = this.mover;
    // The frame drawn now, not the walk's clock: the hand swings with it.
    const { side, at } = lanternHand(facing, cellOf(this.player).row);
    const [handX, handY] = at;
    const x = this.player.x - this.player.displayOriginX + handX;
    const y = this.player.y - this.player.displayOriginY + handY;
    art
      .setPosition(x, y)
      .setScale(side, 1)
      .setDepth(this.player.depth + 0.5);
    if (akari <= lantern) light.setPosition(x, y);
  }

  /** Akari follows the player, and the mist draws back before it. */
  private shedLight(delta: number): void {
    const { akari, mist } = this;
    if (akari === null) return;
    akari.update(delta, progressOf(this).lit, this.player, this.groundLight);
    this.roomDark?.update(akari.shown, this.player);
    if (mist !== null)
      mist.clear = Phaser.Math.Linear(
        mist.def.clear,
        Math.max(mist.def.clear, LIGHT.clears),
        akari.shown,
      );
  }

  /** Opens at most one window this frame: dialogue, fight or menu (#123). */
  private openWindow(): void {
    const { tile, facing } = this.mover;
    const front = tileInFront(tile, facing);
    const confirm = this.actions.justPressed('confirm');
    if (this.actions.justPressed('reveal')) {
      const spell = this.arawaNow();
      if (spell?.ready === 1) this.casting = true;
      else if (spell !== null) this.scene.get<PromptScene>(PROMPT_SCENE).refuse('reveal');
    }
    if (this.actions.justPressed('light') && this.akariNow() !== null) this.switchLight();
    if (this.casting && !this.mover.moving) {
      this.casting = false;
      if (this.mayReveal()) {
        void this.reveal();
        return;
      }
    }
    // Nobody to talk to among them: the key casts.
    if (confirm && this.maySlow()) {
      this.slip?.slow();
      playSfx(this, 'slow');
      this.crowd?.tint(SLIP.tint);
      void this.castAt({ method: 'slow', landed: true, held: true }, this.player, this.player);
      return;
    }
    const opening = chooseOpening({
      hold: this.hold,
      moving: this.mover.moving,
      confirm,
      // Escape too (#582); but not the B of the screen, held to run.
      menu:
        this.actions.justPressed('menu') ||
        (this.actions.justPressed('cancel') && !isTouched(this)),
      npc: confirm ? this.someoneAt(front) : null,
      wild: confirm ? wildAt(this.wilds, front) : null,
      spot: confirm ? spotAt(this.spots, [front, tile]) : null,
    });
    if (opening?.kind === 'talk') this.talkTo(opening.npc, facing);
    else if (opening?.kind === 'fight') this.fight(opening.wild, facing);
    else if (opening?.kind === 'look') void this.look(opening.spot);
    else if (opening?.kind === 'menu') this.openMenu();
  }

  /** What the place the player stands in is called (#338). */
  private placeNow(): string {
    const { zone } = this.entry;
    const part = NAMED_PARTS.find((p) => {
      const area = p.zone === zone ? this.storyPlaces.get(p.area) : undefined;
      return area !== undefined && inArea(area, this.mover.tile);
    });
    return part?.name ?? PLACE_NAMES[zone];
  }

  /**
   * The keys that do something here and now (#50): confirm, over who stands in
   * front of the player; else, until they first walk, how to walk and the menu.
   */
  private promptNow(): Prompt | null {
    if (this.scene.get<DialogueScene>(DIALOGUE_SCENE).skippable)
      return { items: [{ action: 'cancel', label: 'prompt.skip' }], at: 'corner' };
    if (this.gesture !== null)
      return {
        items: [{ action: 'confirm', label: this.gesture.label }],
        at: 'bottom',
        gesture: true,
      };
    if (this.knot !== null)
      return {
        items: [
          { action: 'move', label: 'prompt.pull' },
          ...(this.knot.told === undefined
            ? [{ action: 'cancel' as const, label: 'prompt.letGo' }]
            : []),
        ],
        at: 'bottom',
      };
    if (this.maySlow())
      return { items: [{ action: 'confirm', label: 'prompt.slow' }], at: 'bottom' };
    if (this.hold !== 'free' || this.mover.moving) return null;
    // Someone in front would hide the one key the player has yet to learn.
    if (this.step !== null && REVEAL_HINTS.has(this.step) && this.mayReveal())
      return { items: [{ action: 'reveal', label: 'prompt.reveal' }], at: 'bottom' };
    if (
      this.step !== null &&
      LIGHT_HINTS.has(this.step) &&
      this.akariNow()?.label === 'prompt.light'
    )
      return { items: [{ action: 'light', label: 'prompt.lightHint' }], at: 'bottom' };
    if (progressOf(this).lit && this.maySee())
      return { items: [{ action: 'light', label: 'prompt.darkHint' }], at: 'bottom' };
    const front = tileInFront(this.mover.tile, this.mover.facing);
    const npc = this.someoneAt(front);
    const wild = wildAt(this.wilds, front);
    const talk = npc !== null;
    // No fight without a shiki: nothing to offer.
    const fight = progressOf(this).shiki !== null && wild !== null;
    const spot = spotAt(this.spots, [front, this.mover.tile]);
    if (talk || fight || spot !== null) {
      const { x, y } = this.cameras.main.worldView;
      const label = talk ? 'prompt.talk' : fight ? 'prompt.fight' : (spot?.prompt ?? 'prompt.look');
      const met =
        npc !== null
          ? this.npcSprites.get(npc)
          : wild !== null && fight
            ? this.wildSprites.get(wild.name)
            : undefined;
      // Over both heads, so that it never hides a face; a thing has none.
      const over = met === undefined ? front.y * TILE : this.headOf(met);
      const top = Math.min(over, this.headOf(this.player));
      return {
        items: [{ action: 'confirm', label }],
        at: { x: front.x * TILE + TILE / 2 - x, y: top - y },
      };
    }
    if (this.walked) return null;
    return {
      items: [
        { action: 'move', label: 'prompt.walk' },
        { action: 'run', label: 'prompt.run' },
        { action: 'menu', label: 'prompt.menu' },
      ],
      at: 'bottom',
    };
  }

  /**
   * The menu in the corner, for the mouse (#534): the keys have theirs, and so has a finger.
   * Not while the help at the foot of the screen already offers it (#539).
   */
  private menuNow(prompt: Prompt | null): Spell | null {
    if (this.hold !== 'free' || !mouseOf(this).used) return null;
    if (prompt?.items.some(({ action }) => action === 'menu') === true) return null;
    return { action: 'menu', label: 'prompt.menu', ready: 1 };
  }

  /** Arawa in the corner, once learned: how near it is to being ready, or that it found nothing (#335). */
  private arawaNow(): Spell | null {
    if (this.hold !== 'free' || this.asShiki() || !progressOf(this).knows('reveal')) return null;
    const action = 'reveal';
    if (this.ink === null) return { action, label: 'prompt.spell', ready: 1 };
    const { ms, found } = this.ink;
    const nothing = !found && ms >= REVEAL.runMs;
    return { action, label: nothing ? 'prompt.nothing' : 'prompt.spell', ready: revealReady(ms) };
  }

  private inPlace(area: string): boolean {
    const place = this.storyPlaces.get(area);
    return place !== undefined && inArea(place, this.mover.tile);
  }

  private byTheRanks(): boolean {
    return this.slipWay !== null && this.inPlace(this.slipWay.near);
  }

  /** Yodomi, on the heads that turn: learned, rested, and the player by the ranks. */
  private maySlow(): boolean {
    return (
      this.hold === 'free' &&
      this.slip?.maySlow === true &&
      progressOf(this).knows('slow') &&
      this.byTheRanks() &&
      this.someoneAt(tileInFront(this.mover.tile, this.mover.facing)) === null
    );
  }

  /** The heads turn, and look; a step begun then is seen. */
  private passBetween(delta: number): void {
    const { slip, crowd } = this;
    const begun = this.stepBegun;
    this.stepBegun = false;
    if (slip === null || crowd === null || this.hold !== 'free') return;
    const { heads, slowed } = slip;
    slip.update(delta);
    if (slowed && !slip.slowed) crowd.tint(null);
    if (heads !== slip.heads && slip.heads === 'turning' && this.byTheRanks())
      playSfx(this, 'heads');
    crowd.look(slip.turned, this.player);
    const { slipWay } = this;
    if (begun && slip.heads === 'watching' && slipWay?.lanes.some((lane) => this.inPlace(lane)))
      void this.seenBetween(slipWay);
  }

  /** Seen: back to the end one came in by, told the first time. */
  private async seenBetween({ zone, back, says }: SlipWay): Promise<void> {
    const times = Number(this.data.get(SEEN) ?? 0);
    this.data.set(SEEN, times + 1);
    this.hold = 'talking';
    this.crowd?.look(1, this.player);
    playSfx(this, 'rumble');
    if (times === 0) await this.say({ id: says });
    else await this.wait(500);
    this.goTo(zone, back.find((spawn) => spawn === this.entry.spawn) ?? back[0], FADE_MS);
  }

  /** In a dream, the player is their shiki (data/dream.ts). */
  private asShiki(): boolean {
    const { asShiki }: ZoneDef = ZONES[this.entry.zone];
    return asShiki === true;
  }

  /** Akari in the corner, once learned: what its key would do. It only burns outdoors. */
  private akariNow(): Spell | null {
    const progress = progressOf(this);
    if (this.hold !== 'free' || this.akari === null || !progress.knows('light')) return null;
    return { action: 'light', label: progress.lit ? 'prompt.lightOut' : 'prompt.light', ready: 1 };
  }

  private switchLight(): void {
    const progress = progressOf(this);
    progress.lit = !progress.lit;
    playSfx(this, progress.lit ? 'light' : 'lightOut');
    if (!progress.lit && this.maySee()) void this.playScene('dark');
    // On the way from a tile to the next, it is for the next to say.
    if (!this.mover.moving) this.shedsOn(this.mover.tile);
  }

  /** Akari burns where it has someone to show: true once the scene has begun. */
  private shedsOn(tile: TilePoint): boolean {
    const scene = sceneLit(this.entry.zone, this.storyPlaces, tile, progressOf(this));
    if (scene === null) return false;
    void this.playScene('lit', scene);
    return true;
  }

  /** The player stands where the dark has something to show. */
  private maySee(): boolean {
    const scene = sceneIn(this.entry.zone, progressOf(this), 'dark');
    const area = this.storyPlaces.get(scene?.dark ?? '');
    return area !== undefined && inArea(area, this.mover.tile);
  }

  /** Nobody walks in the mist without the light, once it is learned. */
  private lostAt(y: number): boolean {
    const progress = progressOf(this);
    if (progress.lit || !progress.knows('light')) return false;
    const mist = mistIn(this.entry.zone, progress);
    return mist?.holds === true && y >= (mist.below ?? 0);
  }

  /** Arawa is learned, and its last ink is dry. */
  private mayReveal(): boolean {
    return this.arawaNow()?.ready === 1;
  }

  /**
   * Arawa (docs/spells.md): the ink runs out from the player's feet and shows,
   * for a while, who went by. The player walks on meanwhile, unless a scene waited for it.
   */
  private async reveal(): Promise<void> {
    playSfx(this, 'reveal');
    const from = { x: this.player.x, y: this.player.y + TILE / 2 - 4 };
    const traces = tracesIn(this.entry.zone, progressOf(this));
    const prints = traces.flatMap(({ foot, path, name }) =>
      printsOf({ foot, path }).map((print) => ({
        foot,
        name,
        print,
        distance: Math.hypot(print.x - from.x, print.y - from.y),
      })),
    );
    const art = this.add.graphics().setDepth(0.5);
    const scene = sceneIn(this.entry.zone, progressOf(this), 'reveal');
    // It may wait for a place of the zone, not for prints: the ink climbs on what stands there.
    const place = this.storyPlaces.get(scene?.revealed ?? '');
    const away =
      place === undefined
        ? Infinity
        : Math.hypot(
            (place.x + place.width / 2) * TILE - from.x,
            (place.y + place.height / 2) * TILE - from.y,
          );
    const close = (distance: number): boolean => distance < REVEAL.reach * TILE * 0.7;
    // Nothing hidden here: the ink runs towards what the objective asks (#592).
    if (!close(away) && !prints.some((p) => reachedByInk(p.distance)))
      prints.push(...this.wayPrints(from));
    const found = [...prints.map((p) => p.distance), away].some(reachedByInk);
    this.ink = { art, ms: 0, from, prints, found };
    const shown = prints.some((p) => p.name === scene?.revealed && close(p.distance));
    if (scene === null || !(shown || close(away))) return;
    this.hold = 'talking';
    await this.wait(REVEAL.runMs + 900);
    await this.playScene('reveal');
    this.release('talking');
  }

  /** The first steps of the way to what the objective asks, as the ink shows them. */
  private wayPrints(from: Point): Shown[] {
    const way = wayNow(
      {
        zone: this.entry.zone,
        at: this.mover.tile,
        places: this.storyPlaces,
        npcs: this.npcs,
        wilds: this.wilds,
        doors: this.doors,
        blocks: this.isBlocked,
        hides: this.isCovered,
      },
      progressOf(this),
    );
    // From one middle of a tile to the next; the player stands on the first.
    const path = (way ?? []).map(({ x, y }) => [x + 0.5, y + 0.5] as const);
    return printsOf({ foot: 'way', path }).map((print) => ({
      foot: 'way',
      name: 'way',
      print,
      distance: Math.hypot(print.x - from.x, print.y - from.y),
    }));
  }

  /** One frame of the ink: its edge running out, and the prints it has reached. */
  private runInk(delta: number): void {
    if (this.ink === null) return;
    const { art, from, prints } = this.ink;
    // The prints wait for what is said about them.
    const held = this.hold === 'talking' && this.ink.ms > REVEAL.runMs;
    if (!held) this.ink.ms += delta;
    const { ms } = this.ink;
    art.clear();
    if (revealReady(ms) === 1) {
      art.destroy();
      this.ink = null;
      return;
    }
    drawInk(art, from, ms);
    for (const { foot, print, distance } of prints) {
      const shown = printShown(ms, distance);
      if (shown > 0) drawPrint(art, foot, print, shown);
    }
  }

  /** The top of what a sprite's frame draws, in world pixels: heads leave more or less room above them. */
  private headOf(sprite: Phaser.GameObjects.Sprite): number {
    // As they stand, that way: what hangs over a head must not follow each breath.
    const standing = cellOf(sprite).column;
    const { cutX, cutY, cutWidth, cutHeight, source } = sprite.texture.get(standing);
    const key = `${sprite.texture.key}:${String(standing)}`;
    let room = this.headRooms.get(key);
    if (room === undefined) {
      const canvas = document.createElement('canvas');
      canvas.width = cutWidth;
      canvas.height = cutHeight;
      const context = canvas.getContext('2d');
      context?.drawImage(source.image as CanvasImageSource, -cutX, -cutY);
      const pixels = context?.getImageData(0, 0, cutWidth, cutHeight).data ?? [];
      const first = pixels.findIndex((value, i) => i % 4 === 3 && value > 0);
      room = first < 0 ? 0 : Math.floor(first / 4 / cutWidth);
      this.headRooms.set(key, room);
    }
    return sprite.y - sprite.displayOriginY + room;
  }

  /** Back to free once the window `held` closes, unless something else holds the player. */
  private release(held: Hold): void {
    if (this.hold === held) this.hold = 'free';
  }

  /** Who stands there to talk to: an NPC, or whoever walks with the player. */
  private someoneAt(tile: TilePoint): ZoneNpc | null {
    const beside = this.group().find(
      ({ follower }) => !follower.moving && sameTile(follower.tile, tile),
    );
    return beside?.npc ?? npcAt(this.npcs, tile);
  }

  /** Whoever walks with the player this step falls in behind the shiki, from where they stood if they were there. */
  private joinCompanion(facing: Direction): void {
    const def = companionOf(progressOf(this));
    // Whoever walked behind already, elsewhere in the file: they go on from where they are.
    const were = new Map(this.group().map(({ npc, follower }) => [npc.name, follower.tile]));
    if (this.companion?.npc.name !== def?.npc) {
      this.companion?.sprite.destroy();
      this.companion =
        def === null
          ? null
          : this.follow(def, facing, were, (from) => this.train[0]?.follower.follow(from));
    }
    const defs = filedBehind(progressOf(this));
    if (defs.map((d) => d.npc).join() === this.train.map(({ npc }) => npc.name).join()) return;
    for (const { sprite } of this.train) sprite.destroy();
    this.train = defs.map((d, i) =>
      this.follow(d, facing, were, (from) => this.train[i + 1]?.follower.follow(from)),
    );
  }

  /** How whoever walks behind is led, at their own pace (data/lead.ts), or null. */
  private led(): LeadDef | null {
    return (
      LEADS.find(
        ({ step, zone, npc }) =>
          this.step === step && this.entry.zone === zone && this.companion?.npc.name === npc,
      ) ?? null
    );
  }

  /** True while the one the player leads frets; too far, they are lost and it starts again. */
  private leads(lead: LeadDef): boolean {
    if (this.companion === null) return false;
    const how = ledBy(this.mover.position, this.companion.follower.position, lead);
    if (how === 'lost') void this.loseThem(lead);
    return how === 'frets';
  }

  private async loseThem({ calls, zone, again }: LeadDef): Promise<void> {
    this.hold = 'talking';
    for (const id of calls) await this.say({ id });
    this.goTo(zone, again, FADE_MS);
  }

  /** The player's shiki aside, everyone who walks behind them. */
  private group(): readonly Companion[] {
    return this.companion === null ? this.train : [this.companion, ...this.train];
  }

  /** Whoever an act left on the map under that name: where they stood, and they are its no more. */
  private leaveAct(name: string): TilePoint | null {
    const actor = this.actActors.get(name);
    if (actor === undefined) return null;
    const { sprite } = actor;
    this.actActors.delete(name);
    sprite.destroy();
    return { x: Math.floor(sprite.x / TILE), y: Math.floor(sprite.y / TILE) };
  }

  /** They leave their place, or come out of the shiki's steps, and walk behind from then on. */
  private follow(
    def: CompanionDef,
    facing: Direction,
    were: ReadonlyMap<string, TilePoint>,
    onStepStart: (from: TilePoint) => void,
  ): Companion {
    const found = this.npcs.find((npc) => npc.name === def.npc);
    if (found !== undefined) this.removeNpc(def.npc);
    const tile = found?.tile ??
      were.get(def.npc) ??
      this.leaveAct(def.npc) ?? { ...this.follower.tile };
    const sheet = keptNow(def.sheet, progressOf(this));
    const sprite = this.addCharacter(sheet, 0, 0);
    this.light(sprite);
    const npc: ZoneNpc = {
      name: def.npc,
      tile,
      facing: found?.facing ?? facing,
      sheet,
      dialogue: toldNow(def.dialogue, progressOf(this)),
    };
    const follower = new Follower({
      tileX: tile.x,
      tileY: tile.y,
      facing: npc.facing,
      walksBack: 4,
      onStepStart,
    });
    this.show(sprite, npc.sheet, follower);
    const embers = def.carries === 'embers' ? new Embers(this, sprite) : null;
    return { npc, sprite, follower, embers };
  }

  /** Opens the NPC's dialogue; they turn to face the player. */
  private talkTo(npc: ZoneNpc, facing: Direction): void {
    const walker = this.group().find((one) => one.npc === npc);
    if (walker !== undefined) {
      walker.follower.turn(opposite(facing));
      this.hold = 'talking';
      // Their words follow the story, even in a zone they never left.
      const defs = [companionOf(progressOf(this)), ...filedBehind(progressOf(this))];
      const told = defs.find((def) => def?.npc === npc.name)?.dialogue ?? npc.dialogue;
      void this.say({ id: toldNow(told, progressOf(this)) }).then(() => this.release('talking'));
      return;
    }
    if (!TURNS_TO_NOBODY.has(npc.sheet))
      this.npcSprites.get(npc)?.setFrame(SHEET_COLUMN[opposite(facing)]);
    if (this.ceremony?.talk(npc) === true) return;
    const { zone } = this.entry;
    const progress = progressOf(this);
    const duel = duelOf(zone, npc.name, progress.year);
    const told = storyDuelOf(duel, progress);
    if (told !== null) {
      void this.storyDuel(told);
      return;
    }
    const climax = climaxOf(zone, npc.name);
    if (climax !== null) {
      void this.meet(climax, npc);
      return;
    }
    const due = this.step === null ? null : examOf(zone, npc.name, progress.year, this.step);
    if (due !== null) {
      void this.examine(due);
      return;
    }
    const lesson = lessonOf(zone, npc.name, progress.year, this.step);
    // One given at this step of the year is what is going on.
    if (lesson !== null && 'step' in LESSONS[lesson] && !this.isTaught(lesson)) {
      void this.teach(lesson);
      return;
    }
    const asked = sceneAsked(zone, npc.name, progress) ?? sceneMet(zone, npc.name, progress);
    if (asked !== null) {
      void this.playScene('talk', asked);
      return;
    }
    // On the story's nights and around them, what is going on comes before the usual business.
    const telling = tellingOf(zone, npc.name, progress);
    if (telling !== null) {
      this.hold = 'talking';
      void this.converse(telling).then(async () => {
        if (telling.beat !== undefined) await this.find(telling.beat);
        this.afterTalk(npc);
      });
      return;
    }
    if (duel !== null) {
      void this.challenge(duel);
      return;
    }
    // A teacher teaches once the player has a shiki: before the ceremony, they only talk.
    // Their lesson comes first; once taught, the examiner among them gives the year's exam.
    const exam = examOf(zone, npc.name, progress.year);
    if (progress.shiki !== null) {
      if (exam !== null && (lesson === null || this.isTaught(lesson))) {
        void this.examine(exam);
        return;
      }
      if (lesson !== null) {
        void this.teach(lesson);
        return;
      }
    }
    this.hold = 'talking';
    void this.say({ id: npc.dialogue }).then(() => {
      if (npc.dialogue === TYPES_TEACHING) this.openTypes();
      else this.afterTalk(npc);
    });
  }

  /** What is said, then each question with the reply to its answer. */
  private async converse({
    dialogue,
    chat = [],
  }: {
    readonly dialogue: Told;
    readonly chat?: readonly Exchange[];
  }): Promise<void> {
    await this.say({ id: toldNow(dialogue, progressOf(this)) });
    for (const { ask, replies } of chat) {
      const picked = await this.say({ id: ask });
      const reply = picked === null ? undefined : replies[picked];
      if (reply === undefined) continue;
      await this.say({ id: reply.say });
      if (reply.casts !== undefined) await this.watch(reply.casts);
      if (reply.act !== undefined) await this.act(reply.act);
      if (reply.morale !== undefined) progressOf(this).morale.shift(reply.morale);
      if (reply.beat !== undefined) this.live(reply.beat);
      if (reply.then !== undefined) await this.say({ id: reply.then });
    }
  }

  /** The keeper of the garden shows the team, whatever they said; else the story may go on. */
  private afterTalk(npc: ZoneNpc): void {
    if (this.entry.zone === gardenZone(progressOf(this)) && npc.name === GARDEN.keeper) {
      this.openTeam();
      return;
    }
    this.release('talking');
    // The last friend of the party seen, the moon veils itself.
    void this.playScene();
  }

  /** The classroom's board: the two circles of types (#149). */
  private openTypes(): void {
    this.hold = 'menu';
    this.scene
      .get(TYPES_SCENE)
      .events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.release('menu'));
    this.scene.launch(TYPES_SCENE);
  }

  /** The garden's keeper opens the team's screen; the garden then shows who stayed. */
  private openTeam(): void {
    this.hold = 'menu';
    void this.keepersPanel(TEAM_SCENE).then(() => this.release('menu'));
  }

  /** A panel of the garden's keeper, until it closes: the garden then shows who stayed. */
  private keepersPanel(key: typeof TEAM_SCENE | typeof POSTS_SCENE): Promise<void> {
    return new Promise((resolve) => {
      this.scene.get(key).events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
        this.fillGarden();
        void autoSaveOf(this).save();
        resolve();
      });
      this.scene.launch(key);
    });
  }

  /** A tile of the walled garden nobody stands on. */
  private readonly gardenFree = (tile: TilePoint): boolean => {
    const area = this.storyPlaces.get(GARDEN.area);
    const taken = [this.mover.tile, this.follower.tile, ...this.residents.map((r) => r.tile)];
    // Whoever comes to the keeper finds room beside them.
    const keeper = this.npcs.find((npc) => npc.name === GARDEN.keeper)?.tile;
    const beside = keeper !== undefined && tilesApart(keeper, tile) <= 1;
    return (
      !beside &&
      area !== undefined &&
      inArea(area, tile) &&
      !this.isBlocked(tile.x, tile.y) &&
      !this.isCovered(tile.x, tile.y) &&
      !taken.some((t) => sameTile(t, tile))
    );
  };

  /** Puts the creatures out of the team, and at no post, in the garden, the latest captured first. */
  private fillGarden(home = false): void {
    for (const { sprite } of this.residents) sprite.destroy();
    this.residents = [];
    const area = this.storyPlaces.get(GARDEN.area);
    if (area === undefined) return;
    const { bonds, team, vigil } = progressOf(this);
    const away = [...team, ...watching(vigil)];
    const { students: where, left, all } = gardenNow(progressOf(this));
    if (left === true) return;
    const leaving = where === 'gathered';
    const out = bonds
      .filter((_, i) => all === true || !away.includes(i))
      .slice(-(leaving ? DEPARTURE.own : all === true ? bonds.length : GARDEN.shown))
      .map(({ species, method, dark }) => ({ species, method, dark: dark === true, own: true }));
    const tiles = Array.from({ length: area.width * area.height }, (_, i) => ({
      x: area.x + (i % area.width),
      y: area.y + Math.floor(i / area.width),
    }));
    // The students' own rest there too, from year 2 on.
    const usual = progressOf(this).year > 1 && (home || where !== 'away') ? GARDEN.school : [];
    const students = leaving ? DEPARTURE.file : usual;
    const school = students.map((s) => ({ ...s, dark: false, own: false }));
    const shown = leaving || all === true ? out.length + school.length : GARDEN.shown;
    const keeper = this.npcs.find((npc) => npc.name === GARDEN.keeper)?.tile;
    // By him, the nearest first.
    if (all === true && keeper !== undefined)
      tiles.sort((a, b) => tilesApart(keeper, a) - tilesApart(keeper, b));
    for (const { species, method, dark, own } of [...out, ...school].slice(0, shown)) {
      const free = tiles.filter(this.gardenFree);
      const tile = free[all === true ? 0 : Math.floor(Math.random() * free.length)];
      if (tile === undefined) return;
      const x = tile.x * TILE + TILE / 2;
      const y = tile.y * TILE + TILE / 2;
      const sprite = this.add.sprite(x, y, SPECIES[species].sheet, SHEET_COLUMN.down).setDepth(y);
      if (dark) sprite.setTint(DARK_TINT);
      this.idles(sprite);
      this.light(sprite);
      this.shine(sprite, species);
      this.residents.push({ sprite, sheet: SPECIES[species].sheet, tile, method, own });
    }
  }

  /** Each creature of the garden takes a step: towards the player, or away (GAME_DESIGN.md §5.4). */
  private stirGarden(): void {
    const { mood, all } = gardenNow(progressOf(this));
    if (all === true) return;
    // Nothing moves any more: they are about to leave.
    if (this.hold === 'talking' && mood === 'frozen') return;
    const area = this.storyPlaces.get(GARDEN.area);
    const inside = area !== undefined && inArea(area, this.mover.tile);
    // The one the lesson is about, until someone takes care of it.
    const sick = this.standing(GARDEN.patient)?.sprite;
    if (sick !== undefined && !this.soothed) this.tremble(sick);
    for (const resident of this.residents) {
      const { sprite, tile, method } = resident;
      if (mood === 'uneasy') {
        // The bound ones do not stir at all (docs/year-2.md).
        if (method === 'tame') this.tremble(sprite);
        continue;
      }
      const player = inside ? this.mover.tile : null;
      const to = roam(tile, method, player, this.gardenFree, Math.random);
      if (to === null) continue;
      resident.tile = to;
      sprite.setFrame(SHEET_COLUMN[facingTo(tile, to)]);
      this.tweens.add({
        targets: sprite,
        x: to.x * TILE + TILE / 2,
        y: to.y * TILE + TILE / 2,
        duration: GARDEN.stepMs,
        onUpdate: () => sprite.setDepth(sprite.y),
      });
    }
  }

  /** A shiver: a pixel aside and back, a few times, now and then. */
  private tremble(sprite: Phaser.GameObjects.Sprite): void {
    const { x } = sprite;
    this.time.addEvent({
      delay: GARDEN.shiverMs,
      repeat: GARDEN.shivers * 2 - 1,
      startAt: Math.random() * GARDEN.shiverMs,
      callback: () => {
        if (sprite.active) sprite.setX(sprite.x === x ? x + 1 : x);
      },
    });
  }

  /** Opens the menu beside the world; the player waits until it closes, then `after` runs. */
  private openMenu(after?: () => void): void {
    this.hold = 'menu';
    this.scene.get(SIDE_MENU_SCENE).events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      // The title comes up (#595): there is no world to go back to.
      if (!this.scene.isActive()) return;
      this.release('menu');
      after?.();
    });
    const call: SideMenuCall = { objective: this.asked ?? objectiveOf(progressOf(this)) };
    this.scene.launch(SIDE_MENU_SCENE, call);
  }

  /**
   * Starts a fight with the wild creature, with the HP it kept. Once the map
   * fades back in, a captured creature has left it; a fled one hides elsewhere
   * in the zone (GAME_DESIGN.md §6); after a loss it stays. A hurt one gives a hint.
   */
  private fight(wild: WildSpot, facing: Direction): void {
    const { species, name } = wild;
    // No shiki yet (a game from before the ceremony): no fight, rather than a paused world.
    if (!isSpeciesId(species) || progressOf(this).shiki === null) return;
    const { zone } = this.entry;
    const hurt = progressOf(this).wilds;
    const own = this.hideouts.filter((h) => h.wild === name);
    const here = own.find((h) => sameTile(h.tile, wild.tile))?.name ?? null;
    // Chosen now, while the player and the shiki stand still: nobody is in the way.
    const isFree = (tile: TilePoint): boolean =>
      !this.isBlocked(tile.x, tile.y) &&
      !sameTile(tile, this.mover.tile) &&
      !(this.shikiSheet !== null && sameTile(tile, this.follower.tile));
    const home = this.homes.get(name) ?? wild.tile;
    const place = pickHideout(home, own, wild.tile, isFree, Math.random);
    const start: BattleStart = {
      kind: 'wild',
      wild: {
        species,
        zone,
        name,
        hp: hurt.of(zone, name)?.hp ?? SPECIES[species].hp,
        hideout: here,
        fleeTo: place === null ? here : place.hideout,
      },
    };
    this.wildSprites.get(name)?.setFrame(SHEET_COLUMN[opposite(facing)]);
    void this.battle(start).then((end) => {
      if (end === undefined) return;
      if (end.outcome === 'captured') {
        this.wilds = this.wilds.filter((w) => w.name !== name);
        this.wildSprites.get(name)?.destroy();
        this.wildSprites.delete(name);
        this.clearHint(name);
        return;
      }
      if (end.outcome === 'fled' && place !== null) this.moveWild(name, place.tile);
      const now = this.wilds.find((w) => w.name === name);
      if (now !== undefined && hurt.of(zone, name) !== null) this.showHint(now);
    });
  }

  /** A fled wild creature now stands on `tile`. */
  private moveWild(name: string, tile: TilePoint): void {
    this.wilds = this.wilds.map((w) => (w.name === name ? { ...w, tile } : w));
    this.clearHint(name);
    this.wildSprites
      .get(name)
      ?.setPosition(tile.x * TILE + TILE / 2, tile.y * TILE + TILE / 2)
      .setDepth(tile.y * TILE + TILE / 2);
  }

  /**
   * Shows where a hurt wild creature hides (#115): it rustles now and then,
   * like a shaking bush, and tracks lie on the tiles around it.
   */
  private showHint(wild: WildSpot): void {
    const sprite = this.wildSprites.get(wild.name);
    if (sprite === undefined || this.hints.has(wild.name)) return;
    const { tile } = wild;
    const tracks = this.add.graphics().fillStyle(WILD_HINT.trackColor, WILD_HINT.trackAlpha);
    for (const offset of WILD_HINT.tracks) {
      // No tracks on a tree, a wall or off the map.
      if (this.isBlocked(tile.x + offset.x, tile.y + offset.y)) continue;
      const x = (tile.x + offset.x) * TILE;
      const y = (tile.y + offset.y) * TILE;
      // Two small paw prints, one step apart, on whole pixels.
      for (const paw of WILD_HINT.paws)
        tracks.fillRect(x + paw.x, y + paw.y, WILD_HINT.pawSize, WILD_HINT.pawSize);
    }
    this.light(tracks);
    const baseX = sprite.x;
    // One tick per shake step: a few steps aside and back, then still until the next rustle.
    // Whole pixels only: the shake jumps, it does not slide.
    const { shakeMs, shakes, shakePx, rustleEveryMs } = WILD_HINT;
    const period = Math.round(rustleEveryMs / shakeMs);
    let tick = 0;
    const rustle = this.time.addEvent({
      delay: shakeMs,
      loop: true,
      callback: () => {
        const step = tick++ % period;
        sprite.setX(baseX + (step < shakes * 2 && step % 2 === 0 ? shakePx : 0));
      },
    });
    this.hints.set(wild.name, { rustle, tracks, baseX });
  }

  private clearHint(name: string): void {
    const hint = this.hints.get(name);
    if (hint === undefined) return;
    this.wildSprites.get(name)?.setX(hint.baseX);
    hint.rustle.remove();
    hint.tracks.destroy();
    this.hints.delete(name);
  }

  /**
   * The challenger's duel (data/duels.ts): the challenge, and on « yes » the
   * fight, then what they say of it. Once won, they only talk.
   */
  private async challenge(duel: DuelId): Promise<void> {
    const def = DUELS[duel];
    const progress = progressOf(this);
    this.hold = 'talking';
    try {
      if (progress.hasWon(duel)) {
        await this.say({ id: def.done });
      } else if ((await this.say({ id: def.challenge })) !== def.accept) {
        await this.say({ id: def.declined });
      } else {
        const end = await this.battle({ kind: 'duel', duel }, 'talking');
        if (end === undefined) return;
        await this.say({ id: end.outcome === 'won' ? def.won : def.lost });
      }
    } finally {
      // Whatever happened, the player walks again.
      this.release('talking');
    }
  }

  /**
   * The duel the story brings (data/story.ts, docs/rival.md): won or lost, time
   * goes by and the year goes on.
   */
  private async storyDuel(told: StoryDuel): Promise<void> {
    this.hold = 'talking';
    try {
      const { duel } = told;
      if ((await this.say({ id: told.challenge })) !== DUELS[duel].accept) {
        await this.say({ id: told.declined });
        return;
      }
      const end = await this.battle({ kind: 'duel', duel }, 'talking');
      if (end === undefined) return;
      await this.say({ id: end.outcome === 'won' ? told.won : told.lost });
      if (told.then !== undefined) await this.say({ id: told.then });
      await this.timeSkip(told.skip, told.beat);
    } finally {
      this.release('talking');
    }
  }

  /** What there is to look at, drawn again: the step changed, or one was read. */
  private showSpots(): void {
    this.spots = spotsIn(this.entry.zone, this.storyPlaces, progressOf(this));
    this.spotArt?.clear();
    this.glint?.clear();
    for (const { spot, area } of this.spots) {
      if (spot.look === undefined || this.spotArt === null) continue;
      const x = (area.x + area.width / 2) * TILE;
      const y = (area.y + area.height / 2) * TILE;
      drawSpot(this.spotArt, spot.look, x, y);
      this.glint?.fillStyle(WINDOW_GLOW, 1);
      this.glint?.fillRect(x + 10, y - 16, 2, 10).fillRect(x + 6, y - 12, 10, 2);
    }
  }

  /** Reads a spot: what it says, then the beat it keeps and the time that goes by. */
  private async look(spot: SpotDef): Promise<void> {
    this.hold = 'talking';
    try {
      const area = this.storyPlaces.get(spot.area);
      if (spot.knot === true && area !== undefined) {
        const at = { x: (area.x + area.width / 2) * TILE, y: (area.y + area.height) * TILE };
        if (!(await this.untie(at))) return;
      }
      await this.say({ id: toldNow(spot.dialogue, progressOf(this)) });
      if (spot.endsYear !== undefined) {
        await this.endYear(spot.endsYear);
        return;
      }
      if (spot.board === true) {
        this.openTypes();
        return;
      }
      if (spot.skip !== undefined) {
        await this.timeSkip(spot.skip, spot.beat);
        return;
      }
      if (spot.beat === undefined) return;
      await this.find(spot.beat);
    } finally {
      this.release('talking');
    }
  }

  /** Keeps a beat, then says what comes once all the step looked for is found. */
  private async find(beat: BeatId): Promise<void> {
    const progress = progressOf(this);
    // Before this one ends the step.
    const step = stepOf(progress);
    this.live(beat);
    const sought = step === null ? undefined : SOUGHT[step];
    if (sought?.done === undefined || !sought.beats.includes(beat)) return;
    if (sought.beats.every((b) => progress.has(b))) await this.say({ id: sought.done });
  }

  /** Keeps a moment of the story, saved at once. */
  private live(beat: BeatId): void {
    const progress = progressOf(this);
    progress.live(beat);
    if (hasStrayed(progress)) this.shiki.setVisible(false);
    // They come one after the other, within a step.
    if (COMPANIONS.some(({ after }) => after === beat)) this.joinCompanion(this.mover.facing);
    this.showSpots();
    void autoSaveOf(this).save();
  }

  /** The scene that plays by itself as the player comes in during a step (data/story.ts), if any. */
  private async playScene(
    how: SceneCue = 'enter',
    scene = sceneIn(this.entry.zone, progressOf(this), how),
  ): Promise<void> {
    if (scene === null || this.ceremony !== null) return;
    this.hold = 'talking';
    try {
      if (how === 'enter') await this.wait(FADE_MS);
      if (scene.sure !== undefined && (await this.say({ id: scene.sure })) !== 0) return;
      if (scene.enters !== undefined) await this.walkIn(scene.enters);
      if (scene.before !== undefined) await this.act(scene.before);
      await this.converse(scene);
      if (scene.bolts !== undefined) await this.walkIn(scene.bolts);
      this.sceneOver = true;
      if (scene.act !== undefined) await this.act(scene.act);
      if (!this.sceneOver) return;
      // A scene that ends on black keeps its beat there.
      const { endsYear, endsGame } = scene;
      if (scene.skip === undefined && endsYear === undefined && endsGame === undefined)
        this.live(scene.beat);
      if (scene.leaves !== undefined) await this.walkOff(scene.leaves);
      if (scene.then !== undefined) await this.say({ id: scene.then });
      if (scene.skip !== undefined) await this.timeSkip(scene.skip, scene.beat);
      if (endsYear !== undefined) await this.endYear(endsYear, scene.beat);
      if (endsGame !== undefined) await this.endGame(endsGame);
    } finally {
      this.release('talking');
    }
  }

  /** A set piece of the story (src/scenes/acts/), until it is over. */
  private act(id: ActId): Promise<void> {
    return ACTS[id](this.actStage());
  }

  /** Hodoki on a knot over that point of the map: true once it is open, false if the player lets go. */
  private untie(
    at: { readonly x: number; readonly y: number },
    startles?: () => void,
  ): Promise<boolean> {
    return new Promise((done) => {
      const knot = new Knot(KNOT.loops, Math.random);
      this.knot = { knot, view: new KnotView(this, knot, at), waitMs: 0, done, startles };
    });
  }

  /** The last knot of the game: no way out of it but the last loop, and a word at each. */
  private letGo(
    at: { readonly x: number; readonly y: number },
    loops: number,
    told: (loop: number) => Promise<void>,
  ): Promise<void> {
    return new Promise((resolve) => {
      const knot = new Knot(loops, Math.random, true);
      const view = new KnotView(this, knot, at);
      this.knot = { knot, view, waitMs: 0, done: () => resolve(), startles: undefined, told };
    });
  }

  /** One frame of the knot being untied. */
  private playKnot(delta: number): void {
    const { knot: now } = this;
    if (now === null || now.telling === true) return;
    now.view.update(delta);
    now.waitMs = Math.max(0, now.waitMs - delta);
    if (now.waitMs > 0) return;
    const letGo = now.told === undefined && this.actions.justPressed('cancel');
    if (letGo || now.knot.open || now.startled === true) {
      this.knot = null;
      now.view.destroy();
      now.done(now.knot.open);
      return;
    }
    const side = DIRECTIONS.find((way) => this.actions.justPressed(way));
    if (side === undefined) return;
    const pull = now.knot.pull(side);
    playSfx(this, KNOT.sounds[pull]);
    if (pull === 'tightens') {
      now.waitMs = KNOT.tightMs;
      now.view.tightens();
      now.startled = now.startles !== undefined;
      now.startles?.();
      return;
    }
    if (pull === 'opens') now.waitMs = KNOT.openMs;
    now.view.draw();
    if (now.told === undefined) return;
    now.telling = true;
    void now.told(now.knot.done - 1).finally(() => {
      now.telling = false;
    });
  }

  /** One frame of the gesture an act asked for. */
  private playGesture(): void {
    const { gesture } = this;
    if (gesture === null) return;
    const { run, draw, done } = gesture;
    const result = run.update(this.now, this.actions.edges('confirm'));
    draw(run.elapsedMs, run.holdMs);
    if (result === null) return;
    this.gesture = null;
    done(result);
  }

  /** Everyone steps back from where the player looks, still facing it: as far as the player's way is clear. */
  private async fallBack(tiles: number, ms: number): Promise<void> {
    const step = STEP[opposite(this.mover.facing)];
    const { tile } = this.mover;
    let far = 0;
    while (far < tiles && !this.isBlocked(tile.x + step.x * (far + 1), tile.y + step.y * (far + 1)))
      far++;
    if (far === 0) return;
    for (const walker of this.walkers()) {
      const { x, y } = walker.tile;
      walker.place({ x: x + step.x * far, y: y + step.y * far });
    }
    // Already there for the logic; on screen, they walk it.
    await new Promise<void>((resolve) => {
      this.tweens.addCounter({
        from: far,
        to: 0,
        duration: (ms * far) / tiles,
        onUpdate: (counter) => {
          const left = counter.getValue() ?? 0;
          this.lag = { x: -step.x * left, y: -step.y * left };
        },
        onComplete: () => resolve(),
      });
    });
    this.lag = null;
  }

  /** The player, their shiki, and everyone behind. */
  private walkers(): readonly TileWalker[] {
    return [this.mover, this.follower, ...this.group().map(({ follower }) => follower)];
  }

  private actStage(): ActStage {
    return {
      scene: this,
      progress: progressOf(this),
      actors: this.actActors,
      say: (start) => this.say(start),
      wait: (ms) => this.wait(ms),
      walk: (actor, path, tilesPerSecond) => this.walk(actor, path, tilesPerSecond),
      addActor: (sheet, tile) => this.addActor(sheet, tile),
      standing: (name) => this.standing(name),
      art: (key) =>
        [...this.standingArt].flatMap(([id, parts]) =>
          id.startsWith(`${key}@`)
            ? parts.filter((part) => part instanceof Phaser.GameObjects.Image)
            : [],
        ),
      takeWilds: () =>
        this.wilds.flatMap(({ name, species }) => {
          const sprite = this.wildSprites.get(name);
          if (sprite === undefined || !isSpeciesId(species)) return [];
          this.idlers.delete(sprite);
          return [{ sprite, sheet: SPECIES[species].sheet }];
        }),
      everyone: () => [this.player, this.shiki, ...this.group().map(({ sprite }) => sprite)],
      gesture: (def, label, draw) =>
        new Promise((done) => {
          const run = new GestureRun(def, { startMs: this.now });
          this.gesture = { run, label, draw, done };
        }),
      duel: async (duel) =>
        (await this.battle({ kind: 'duel', duel }, 'talking'))?.outcome === 'won',
      asked: async () => (await this.battle({ kind: 'asked' }, 'talking'))?.outcome === 'yielded',
      team: () => this.keepersPanel(TEAM_SCENE),
      posts: async () => {
        await this.keepersPanel(POSTS_SCENE);
        return this.scene.get<PostsScene>(POSTS_SCENE).nightFalls;
      },
      vigil: async (post, watcher) => {
        const end = await this.battle({ kind: 'vigil', post, watcher }, 'talking');
        if (end === undefined) return null;
        return { won: end.outcome === 'yielded', watched: end.watched === true };
      },
      untie: (at, startles) => this.untie(at, startles),
      letGo: (at, loops, told) => this.letGo(at, loops, told),
      ofTheCrowd: (area) => this.crowd?.lead(area) ?? null,
      crowd: () => this.crowd?.images ?? [],
      fallBack: (tiles, ms) => this.fallBack(tiles, ms),
      notYet: () => {
        this.sceneOver = false;
      },
      plays: (track) => {
        this.played = track;
      },
      gone: (sprite) => this.gone(sprite),
      light: (object) => this.light(object),
      castAt: (look, caster, target) => this.castAt(look, caster, target),
      breathes: (sprite, on) => {
        if (on) this.idlers.set(sprite, 0);
        else this.idlers.delete(sprite);
      },
      turn: (player, companion) => {
        this.mover.turn(player);
        if (companion !== undefined) this.companion?.follower.turn(companion);
      },
      turnShiki: (facing) => this.follower.turn(facing),
      shikiRests: () => {
        this.shikiRests = true;
        this.shiki.anims.stop();
        if (this.shikiSheet !== null) this.shiki.setTexture(this.shikiSheet);
        this.idlers.delete(this.shiki);
        return { shiki: this.shiki, player: this.player };
      },
      mist: (whole, ms) =>
        new Promise((resolve) => {
          const { mist } = this;
          if (mist === null) return resolve();
          this.tweens.add({ targets: mist, whole, duration: ms, onComplete: () => resolve() });
        }),
      watchPlayer: () => {
        this.cameras.main.startFollow(this.player, true);
      },
      dimLanterns: (level) => this.dimLanterns(level),
      takeCompanion: () => {
        const { companion } = this;
        this.companion = null;
        return companion;
      },
      giveBack: (companion) => {
        this.companion = companion;
      },
      garden: {
        residents: () => this.residents,
        takeStudents: () => {
          const students = this.residents.filter((r) => !r.own);
          this.residents = this.residents.filter((r) => r.own);
          return students;
        },
        openGates: () => {
          for (const gate of this.gates) gate.setFrame(DEPARTURE.gateOpen);
        },
        fill: () => this.fillGarden(true),
      },
    };
  }

  /** The lanterns' brightness, on top of the hour's. */
  private dimLanterns(level: number): void {
    this.lanternLevel = level;
    this.applyDaylight();
  }

  /** Fades out where it stands, and leaves the map. */
  private gone(sprite: Phaser.GameObjects.Sprite): Promise<void> {
    return new Promise((resolve) => {
      this.tweens.add({
        targets: sprite,
        alpha: 0,
        duration: 450,
        onComplete: () => {
          sprite.destroy();
          resolve();
        },
      });
    });
  }

  /** A few notes when the mission is a new one (#414): not on another map, nor as a game is opened. */
  private tellMission(key: string | null): void {
    const heard: unknown = this.registry.get(MISSION_HEARD);
    if (heard === key) return;
    this.registry.set(MISSION_HEARD, key);
    if (heard !== undefined && key !== null) playSfx(this, 'mission');
  }

  /** Someone of the zone, with their sprite. */
  private standing(name: string): Standing | null {
    const npc = this.npcs.find((n) => n.name === name);
    const sprite = npc === undefined ? undefined : this.npcSprites.get(npc);
    if (npc === undefined || sprite === undefined) return null;
    return { npc, sprite, sheet: npc.sheet, tile: npc.tile };
  }

  /** Who stands in the zone now, as the story has them. */
  private castNow(): ZoneNpc[] {
    const progress = progressOf(this);
    const { zone } = this.entry;
    let npcs = [...this.planned];
    // A challenger needs a shiki to face: before the ceremony, they are not there yet.
    if (progress.shiki === null) {
      npcs = npcs.filter((npc) => duelOf(zone, npc.name, progress.year) === null);
    }
    // The ceremony over, its attendants leave the shrine or say something else (#191).
    if (zone === CEREMONY.zone && progress.house !== null) {
      npcs = attendantsAfter(npcs, CEREMONY.afterwards);
    }
    // The climax's creature waits for both spells, learned at the first lesson, and only once.
    npcs = npcs.filter((npc) => {
      const climax = climaxOf(zone, npc.name);
      return climax === null || this.climaxWaits(climax);
    });
    return [
      ...castIn(zone, npcs, this.storyPlaces, progress),
      ...watchIn(zone, this.storyPlaces, progress),
    ];
  }

  /** The story moved on without leaving the map (#417): whoever is elsewhere now fades away, whoever came fades in. */
  private recast(): void {
    const walking = new Set(this.group().map(({ npc }) => npc.name));
    const now = this.castNow().filter(({ name }) => !walking.has(name));
    const { x, y } = this.mover.position;
    const [px, py] = [Math.round(x), Math.round(y)];
    const shiki = this.follower.tile;
    // Someone comes where the player or the shiki stands: once they have moved.
    const taken = now.some(
      ({ name, tile }) =>
        ((tile.x === px && tile.y === py) || (tile.x === shiki.x && tile.y === shiki.y)) &&
        npcAt(this.npcs, tile)?.name !== name,
    );
    if (taken) return;
    this.castStale = false;
    const before = this.npcSprites;
    const kept = new Set<ZoneNpc>();
    this.npcSprites = new Map();
    for (const npc of now) {
      const same = this.npcs.find(
        ({ name, tile, sheet }) =>
          name === npc.name &&
          sheet === npc.sheet &&
          tile.x === npc.tile.x &&
          tile.y === npc.tile.y,
      );
      const sprite = same === undefined ? undefined : before.get(same);
      if (same !== undefined && sprite !== undefined) {
        kept.add(same);
        this.npcSprites.set(npc, sprite);
        continue;
      }
      const actor = this.addActor(npc.sheet, npc.tile);
      actor.sprite.setFrame(SHEET_COLUMN[npc.facing]).setAlpha(0);
      if (npc.dark === true) actor.sprite.setTint(DARK_TINT);
      this.wade(actor.sprite, npc.tile);
      this.tweens.add({ targets: actor.sprite, alpha: 1, duration: FADE_MS });
      this.npcSprites.set(npc, actor.sprite);
    }
    for (const [npc, sprite] of before) {
      if (kept.has(npc)) continue;
      this.tweens.add({
        targets: sprite,
        alpha: 0,
        duration: FADE_MS,
        onComplete: () => sprite.destroy(),
      });
    }
    this.npcs = now;
  }

  /** Takes someone off the map: their tile is free again, the blocking test reads this list. */
  private removeNpc(name: string): void {
    const found = this.standing(name);
    if (found === null) return;
    found.sprite.destroy();
    this.npcSprites.delete(found.npc);
    this.npcs = this.npcs.filter((other) => other !== found.npc);
  }

  /** A sprite on a tile, lit like the map. */
  private addActor(sheet: SheetKey, tile: TilePoint): Actor {
    const { x, y } = centreOf(tile);
    const sprite = this.addCharacter(sheet, x, y).setDepth(y);
    this.light(sprite);
    return { sprite, sheet };
  }

  /**
   * Walks an actor along tiles. One tween over the whole path, not one per leg:
   * a leg chained on the previous one's end would start a frame late, so the
   * walk would last longer at a low frame rate.
   */
  private async walk(
    actor: Actor,
    path: readonly TilePoint[],
    tilesPerSecond: number,
  ): Promise<void> {
    const { sprite, sheet } = actor;
    const points = [{ x: sprite.x, y: sprite.y }, ...path.map(centreOf)];
    const length = pathLength(points);
    let facing: Direction = 'down';
    if (length > 0) {
      await new Promise<void>((resolve) => {
        let leg = -1;
        this.tweens.addCounter({
          from: 0,
          to: length,
          duration: (length / TILE / tilesPerSecond) * 1000,
          onUpdate: (counter) => {
            const at = pointAlong(points, counter.getValue() ?? 0);
            if (at.leg !== leg) {
              leg = at.leg;
              const a = points[leg];
              const b = points[leg + 1];
              if (a !== undefined && b !== undefined) facing = facingTo(a, b);
              sprite.anims.play(walkKey(sheet, facing), true);
            }
            sprite.setPosition(snapToArt(at.x), snapToArt(at.y)).setDepth(sprite.y);
          },
          onComplete: () => resolve(),
        });
      });
    }
    sprite.anims.stop();
    sprite.setFrame(SHEET_COLUMN[facing]);
  }

  /**
   * Moves a sprite to a point: the tween runs on exact values, the sprite
   * stands on whole world pixels, like every walker (no half pixels).
   */
  private slide(
    sprite: Phaser.GameObjects.Sprite,
    to: Point,
    duration: number,
    ease: string,
  ): Promise<void> {
    return new Promise((resolve) => {
      const at = { x: sprite.x, y: sprite.y };
      this.tweens.add({
        targets: at,
        x: to.x,
        y: to.y,
        duration,
        ease,
        onUpdate: () => {
          sprite.setPosition(snapToArt(at.x), snapToArt(at.y)).setDepth(sprite.y);
        },
        onComplete: () => resolve(),
      });
    });
  }

  /** Someone comes in through the map's points, and stands on the last one, as the cast has them. */
  private async walkIn({ npc: name, by, speed }: Walk): Promise<void> {
    const cast = CAST.find(
      (c) => c.zone === this.entry.zone && c.npc === name && by.at(-1) === c.point,
    );
    const [from, ...path] = by.flatMap((point) => this.storyPlaces.get(point) ?? []);
    const end = path.at(-1);
    if (cast === undefined || from === undefined || end === undefined) return;
    // Already here, it is they who walk.
    this.removeNpc(name);
    const sheet = keptNow(cast.sheet, progressOf(this));
    const actor = this.addActor(sheet, from);
    await this.walk(actor, path, speed);
    actor.sprite.setFrame(SHEET_COLUMN[cast.facing]);
    const { facing } = cast;
    const npc: ZoneNpc = {
      name,
      tile: { x: end.x, y: end.y },
      facing,
      sheet,
      dialogue: toldNow(cast.dialogue, progressOf(this)),
    };
    this.npcs = [...this.npcs, npc];
    this.npcSprites.set(npc, actor.sprite);
  }

  /** Whoever stands in a flooded field does so up to the knees. */
  private wade(sprite: Phaser.GameObjects.Sprite, { x, y }: TilePoint): void {
    if (this.ground?.terrain(x, y) !== 'paddy') return;
    const { knees, ripple } = WADING;
    sprite.setCrop(0, 0, sprite.width, sprite.height - knees).setY(sprite.y + knees / 2);
    const water = sprite.y - knees;
    const rings = this.add.graphics({ x: sprite.x, y: water }).setDepth(sprite.depth + 0.1);
    for (const [width, alpha] of ripple)
      rings.lineStyle(1, ACCENTS.light, alpha).strokeEllipse(0, 0, width, width / 4);
    this.tweens.add({ targets: rings, alpha: 0.35, duration: 1300, yoyo: true, repeat: -1 });
  }

  /** Someone walks away through the map's points, and is gone. */
  private async walkOff({ npc, by, speed }: Walk): Promise<void> {
    // Whoever walked with the player leaves from where they are.
    const { companion } = this;
    const along = companion?.npc.name === npc;
    const actor = along
      ? { sprite: companion.sprite, sheet: companion.npc.sheet }
      : this.standing(npc);
    if (actor === null) return;
    if (along) this.companion = null;
    const path = by.flatMap((name) => this.storyPlaces.get(name) ?? []);
    await this.walk(actor, path, speed);
    if (along) actor.sprite.destroy();
    else this.removeNpc(npc);
  }

  /**
   * Time goes by on black, then the player is where the skip leads. The beat is kept
   * once all is black, with the place: a tab closed meanwhile comes back there.
   */
  private async timeSkip(id: keyof typeof SKIPS, beat?: BeatId): Promise<void> {
    const { lines, hour, to = BED }: TimeSkip = SKIPS[id];
    await this.fadeOut(YEAR_END_FADE_MS / 2);
    if (beat !== undefined) progressOf(this).live(beat);
    const save = autoSaveOf(this);
    save.place = { ...to };
    void save.save();
    await this.interlude(lines);
    dayClockOf(this).set(hour);
    this.goTo(to.zone, to.spawn, 0);
  }

  private wait(ms: number): Promise<void> {
    return new Promise((resolve) => this.time.delayedCall(ms, resolve));
  }

  /**
   * True while the climax waits for the player: both spells learned at the
   * first lesson, which alone can end it, in its own year, at the story's second
   * full moon, and not over yet (docs/story.md).
   */
  private climaxWaits(id: ClimaxId): boolean {
    const progress = progressOf(this);
    return (
      progress.year === CLIMAXES[id].year &&
      stepOf(progress) === CLIMAXES[id].step &&
      progress.shiki !== null &&
      progress.knows('tame') &&
      progress.knows('bind') &&
      progress.endingOf(id) === null
    );
  }

  /** The camera follows the player from that far below, in tiles. */
  private lookDown(tiles: number): void {
    this.tweens.add({
      targets: this.cameras.main.followOffset,
      y: -tiles * TILE,
      duration: 700,
      ease: 'Sine.easeInOut',
    });
  }

  /** Whether that step brings the player before a climax's creature: then they meet. */
  private meetsAt(tile: TilePoint): boolean {
    for (const npc of this.npcs) {
      const id = climaxOf(this.entry.zone, npc.name);
      if (id === null || !this.climaxWaits(id)) continue;
      const { reach }: ClimaxDef = CLIMAXES[id];
      const area = reach === undefined ? undefined : this.storyPlaces.get(reach);
      if (area === undefined || !inArea(area, tile)) continue;
      void this.meet(id, npc);
      return true;
    }
    return false;
  }

  /**
   * The climax (data/climax.ts, docs/story.md): the meeting, and on « yes »
   * the fight. A loss keeps nothing: it waits, at full HP. Once it gives in, the
   * player lets it go or seals it: kept at once, and it leaves the map for good.
   */
  private async meet(id: ClimaxId, npc: ZoneNpc): Promise<void> {
    const climax: ClimaxDef = CLIMAXES[id];
    this.hold = 'talking';
    // Met from afar, it stands below: the picture comes down to its face, over the words.
    if (climax.reach !== undefined) this.lookDown(MEET_LOOK);
    try {
      if ((await this.say({ id: climax.meet })) !== climax.accept) {
        await this.say({ id: climax.declined });
        return;
      }
      const end = await this.battle({ kind: 'climax', climax: id }, 'talking');
      if (end === undefined) return;
      if (end.outcome !== 'yielded') {
        await this.say({ id: climax.lost });
        return;
      }
      // Beaten, it is the player's to let go or to seal: no answer is not one.
      const { after } = climax;
      this.leaving = after !== undefined;
      let ending: StoryEnding | undefined;
      while (ending === undefined) ending = CHOSEN[(await this.say({ id: climax.choose })) ?? -1];
      progressOf(this).endClimax(id, ending);
      void autoSaveOf(this).save();
      playSfx(this, ending === 'soothed' ? 'tamed' : 'bound');
      // Laid out anew once all is black, the place still holds them while it is told.
      if (after === undefined) this.removeNpc(npc.name);
      await this.say({ id: climax.ended[ending] });
      // The place as the ending leaves it: who lies down there, and who has gone.
      if (after !== undefined) {
        await this.fadeOut(YEAR_END_FADE_MS / 2);
        this.goTo(climax.zone, after, 0);
      }
    } finally {
      if (climax.reach !== undefined) this.lookDown(0);
      this.release('talking');
    }
  }

  /**
   * The teacher's lesson (data/lessons.ts): the lesson, the same follow-up
   * whatever the answer, then the spells learned, saved at once. Once taught,
   * the teacher only talks.
   */
  private async teach(id: LessonId): Promise<void> {
    const lesson = LESSONS[id];
    const progress = progressOf(this);
    this.hold = 'talking';
    try {
      if (this.isTaught(id)) {
        await this.say({ id: lesson.done });
        return;
      }
      await this.say({ id: lesson.lesson });
      if ('triedOn' in lesson) await this.tryOn(lesson.triedOn);
      await this.say({ id: lesson.after });
      progress.learn(lesson.teaches);
      void autoSaveOf(this).save();
      await this.say({ def: learnedDialogue(lesson.teaches) });
    } finally {
      this.release('talking');
    }
  }

  /** The lesson's first spell, cast on someone of the zone: the care of Itawari, and they stop trembling. */
  private async tryOn(name: string): Promise<void> {
    const sprite = this.standing(name)?.sprite;
    if (sprite === undefined) return;
    this.soothed = true;
    playSfx(this, 'heal');
    await this.castAt({ method: 'heal', landed: true, held: true }, sprite, sprite);
  }

  /** Someone captures a creature of the zone, before the player's eyes. */
  private async watch({ by, on, method, becomes }: Casting): Promise<void> {
    const from = this.standing(by)?.sprite;
    const sprite = this.standing(on)?.sprite;
    if (from === undefined || sprite === undefined) return;
    playSfx(this, method === 'tame' ? 'tame' : 'bound');
    await this.castAt({ method, landed: true, held: true }, from, sprite);
    if (becomes === undefined) return;
    playSfx(this, 'tamed');
    // It runs to them, and into the sleeve.
    await this.slide(sprite, { x: from.x, y: from.y }, 600, 'Sine.easeIn');
    this.removeNpc(on);
    from.setTexture(becomes, from.frame.name);
  }

  /** A spell cast in the world, over its target, until it is done. */
  private async castAt(
    look: SpellLook,
    caster: Phaser.GameObjects.Sprite,
    target: Phaser.GameObjects.Sprite,
  ): Promise<void> {
    const at = { x: target.x, y: target.y };
    const layer = (depth: number): Phaser.GameObjects.Graphics =>
      this.add.graphics(at).setScale(0.5).setDepth(depth);
    this.spell = {
      look,
      // The layers are at half size: twice the way in the world.
      from: { x: (caster.x - target.x) * 2, y: (caster.y - target.y) * 2 },
      behind: layer(target.depth - 0.5),
      front: layer(target.depth + 0.5),
      ms: 0,
    };
    await this.wait(SPELL_EFFECT.durationMs);
  }

  /** One frame of the spell cast in the world: at half the fights' size, as its creatures are. */
  private runSpell(delta: number): void {
    if (this.spell === null) return;
    const { behind, front } = this.spell;
    const { look, from } = this.spell;
    const frame = spellFrame(look, this.spell.ms, from, { x: 0, y: 0 });
    paintDabs(behind, frame?.behind ?? []);
    paintDabs(front, frame?.front ?? []);
    this.spell.ms += delta;
    if (frame !== null) return;
    behind.destroy();
    front.destroy();
    this.spell = null;
  }

  /** A lesson is taught once the player knows every spell it teaches. */
  private isTaught(id: LessonId): boolean {
    const progress = progressOf(this);
    return LESSONS[id].teaches.every((spell) => progress.knows(spell));
  }

  /**
   * The year's exam (data/exams.ts, docs/story.md): what is still missing, or
   * the warning and, on « yes », the fight. Passed, the year ends.
   */
  private async examine(id: ExamId): Promise<void> {
    const exam: ExamDef = EXAMS[id];
    const progress = progressOf(this);
    this.hold = 'talking';
    try {
      const gaps = examGaps(examRequired(exam.year), {
        taught: (lesson) => this.isTaught(lesson),
        caught: progress.bonds.map((bond) => bond.species),
        ended: (climax) => progress.endingOf(climax) !== null,
      });
      if (gaps.length > 0) {
        await this.say({
          def: notReadyDialogue(id, gaps, (species) => homeName(species, progress)),
        });
        return;
      }
      if ((await this.say({ id: exam.ready })) !== 0) {
        await this.say({ id: exam.declined });
        return;
      }
      const start = await this.trialOf(id);
      if (start === null) return;
      const end = await this.battle(start, 'talking');
      if (end === undefined) return;
      const passed =
        start.kind === 'duel' ? 'won' : exam.care === undefined ? 'captured' : 'soothed';
      if (end.outcome !== passed) {
        const { failed, knockedOut = failed } = exam;
        await this.say({ id: end.outcome === 'lost' ? failed : knockedOut });
        return;
      }
      // Kept at once, so a tab closed now does not ask for the exam again.
      if (exam.ways !== undefined && end.method !== undefined) this.live(exam.ways[end.method]);
      this.live(exam.beat);
      await this.say({ id: exam.passed });
      await this.timeSkip(exam.skip, exam.beat);
    } finally {
      // Whatever happened, the player walks again; after a pass, the next zone takes over.
      this.release('talking');
    }
  }

  /** What the exam has the player fight: the examiner's team, or a creature set loose, which one if there are several. */
  private async trialOf(id: ExamId): Promise<BattleStart | null> {
    const { duel, pick, creatures }: ExamDef = EXAMS[id];
    if (duel !== undefined) return { kind: 'duel', duel };
    const picked = pick === undefined ? 0 : await this.say({ id: pick });
    const species = creatures[picked ?? 0];
    return species === undefined ? null : { kind: 'exam', exam: id, species };
  }

  /** The year's last scene is over: its recap on black, then the next year's start. */
  private async endYear(id: YearEndId, beat?: BeatId): Promise<void> {
    const { interlude, arrival, arrivalHour } = YEAR_ENDS[id];
    const progress = progressOf(this);
    const recap = yearRecap(progress);
    await this.fadeOut(YEAR_END_FADE_MS);
    // Saved at once: a tab closed on black comes back to the next year.
    if (beat !== undefined) progress.live(beat);
    progress.nextYear();
    const save = autoSaveOf(this);
    save.place = { ...arrival };
    void save.save();
    await this.interlude([...interlude.before, recap, ...interlude.after]);
    dayClockOf(this).set(arrivalHour);
    // Already black: the next zone fades in.
    this.goTo(arrival.zone, arrival.spawn, 0);
  }

  /** The story is over: the seven years on black, then the title, as that ending left it. */
  private async endGame(end: GameEndId): Promise<void> {
    const progress = progressOf(this);
    const recap = gameRecap(progress, end);
    await this.fadeOut(YEAR_END_FADE_MS);
    // Saved at once: a tab closed on black comes back to the evening before.
    progress.endStory(end);
    const save = autoSaveOf(this);
    save.place = { ...THE_EVE.arrival };
    const kept = save.save();
    await this.interlude([...LAST_PAGES.before, ...recap, ...LAST_PAGES.after]);
    if ((await kept) === 'saved' && save.warning() === null) {
      openTitle(this);
      // Nobody moves until the world is gone.
      await new Promise(() => undefined);
    }
    // Not kept, or only in this page: « Continue » could not take it up, so the game goes on from here.
    dayClockOf(this).set(THE_EVE.hour);
    this.goTo(THE_EVE.arrival.zone, THE_EVE.arrival.spawn, 0);
  }

  /** Fades the world camera to black; resolves once it is. */
  private fadeOut(ms: number): Promise<void> {
    const camera = this.cameras.main;
    return new Promise((resolve) => {
      camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => resolve());
      camera.fade(ms, 0, 0, 0, true);
    });
  }

  /** Shows a few words on black over the world, one after the other; resolves once done. */
  private interlude(pages: readonly InterludePage[]): Promise<void> {
    return new Promise((resolve) => {
      this.scene.get(INTERLUDE_SCENE).events.once(INTERLUDE_END, () => resolve());
      const start: InterludeStart = { pages };
      this.scene.launch(INTERLUDE_SCENE, start);
    });
  }

  /**
   * A white flash, a fade to black, then the fight over the paused world.
   * Resolves on resume, with the outcome, as the map fades back in. `then`
   * holds the player from the resume on: 'talking' when the caller says more,
   * so no frame lets them reopen the talk before it does.
   */
  private battle(start: BattleStart, then: Hold = 'free'): Promise<BattleEnd | undefined> {
    this.hold = 'fighting';
    const piece =
      start.kind === 'asked' ? 'machiyoi' : start.kind === 'climax' ? 'climax' : 'battle';
    wantMusic(this, trackNow(piece, progressOf(this)));
    const camera = this.cameras.main;
    const over = new Promise<BattleEnd | undefined>((resolve) => {
      this.events.once(Phaser.Scenes.Events.RESUME, (_sys: unknown, end?: BattleEnd) => {
        if (this.hold === 'fighting') this.hold = then;
        camera.fadeIn(FADE_MS);
        resolve(end);
      });
    });
    camera.once(Phaser.Cameras.Scene2D.Events.FLASH_COMPLETE, () => {
      camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        const launch: BattleLaunch = { ...start, zone: this.entry.zone };
        this.scene.launch(BATTLE_SCENE, launch);
        this.scene.pause();
      });
      camera.fade(FADE_MS, 0, 0, 0, true);
    });
    camera.flash(FIGHT_FLASH_MS, 255, 255, 255, true);
    return over;
  }

  /** `?trial=machiyoi`: her fight again and again, until she gives in (#545). */
  private async tryAsked(): Promise<void> {
    this.registry.remove(TRIAL_KEY);
    let end: BattleEnd | undefined;
    do end = await this.battle({ kind: 'asked' }, 'talking');
    while (end?.outcome === 'lost');
    this.release('talking');
  }

  /** Someone holds the player back on the doorstep, with a word: they walk back out (#340, #413). */
  private async holdBack(dialogue: DialogueId): Promise<void> {
    this.hold = 'talking';
    await this.say({ id: dialogue });
    this.mover.stepOut();
    this.release('talking');
  }

  /** Fades out, then restarts the scene on the zone the door leads to. */
  private leaveThrough(door: Door): void {
    if (!isZoneKey(door.to)) throw new Error(`Door leads to unknown zone "${door.to}"`);
    const { zone: from } = this.entry;
    // Before the ceremony, every way is the one the map draws.
    const detour =
      progressOf(this).house === null
        ? undefined
        : DETOURS.find(
            (d) => d.from === from && d.to === door.to && progressOf(this).year >= (d.since ?? 0),
          );
    const { zone: to, spawn } = detour?.then ?? { zone: door.to, spawn: door.spawn };
    // Between two places outdoors there is only a path: no door slides.
    if (!ZONES[to].outdoors || !ZONES[from].outdoors) playSfx(this, 'door');
    this.goTo(to, spawn, FADE_MS);
  }

  /** Fades out over `ms`, then restarts the scene on `zone`, as through a door. */
  private goTo(to: ZoneKey, spawn: string, ms: number): void {
    this.hold = 'leaving';
    const camera = this.cameras.main;
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      const next: ZoneEntry = { zone: to, spawn, viaDoor: true };
      this.scene.restart(next);
    });
    // Forced: fadeIn and fadeOut share one effect, and an unforced fade-out is
    // ignored while the fade-in still runs, which would leave the player stuck.
    camera.fade(ms, 0, 0, 0, true);
  }

  /** Plays a dialogue over the world; resolves once it closes, with the answer picked if any. */
  private say(start: DialogueStart): Promise<number | null> {
    const dialogue = this.scene.get(DIALOGUE_SCENE) as DialogueScene;
    return new Promise((resolve) => {
      // Resolved as the last line is confirmed, before the band's stop is even
      // processed: a dialogue said next is launched in the same frame as that
      // stop, so the band never vanishes for a frame between the two.
      // Fallback if the band stops another way: only once this launch has
      // started, since the previous dialogue's stop, still queued, would
      // otherwise end this one at once.
      const started = (): void => {
        dialogue.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
          dialogue.events.off(DIALOGUE_END, ended);
          resolve(dialogue.chosen);
        });
      };
      const ended = (chosen: number | null): void => {
        dialogue.events.off(Phaser.Scenes.Events.START, started);
        resolve(chosen);
      };
      dialogue.events.once(DIALOGUE_END, ended);
      dialogue.events.once(Phaser.Scenes.Events.START, started);
      this.scene.launch(DIALOGUE_SCENE, start);
    });
  }

  /** What the ceremony plays its steps with: this scene's dialogues, sprites and camera. */
  private ceremonyStage(): CeremonyStage {
    return {
      hold: (held) => {
        if (held) this.hold = 'ceremony';
        else this.release('ceremony');
      },
      say: (start) => this.say(start),
      dimLanterns: (level) => this.dimLanterns(level),
      npc: (name) => this.standing(name),
      removeNpc: (name) => this.removeNpc(name),
      behindPlayer: () =>
        arrival({ tile: this.mover.tile, facing: this.mover.facing }, this.isBlocked).shiki,
      addActor: (sheet, tile) => this.addActor(sheet, tile),
      walk: (actor, path, tilesPerSecond) => this.walk(actor, path, tilesPerSecond),
      glide: (actor, to, ms) => this.slide(actor.sprite, centreOf(to), ms, 'Sine.easeOut'),
      bindShiki: (species: SpeciesId, from) => {
        const sheet = SPECIES[species].sheet;
        this.shikiSheet = sheet;
        this.shiki.setTexture(sheet, SHEET_COLUMN.down).setVisible(true);
        this.follower = new Follower({
          tileX: from.x,
          tileY: from.y,
          facing: this.mover.facing,
        });
        this.show(this.shiki, sheet, this.follower);
      },
      watch: (actor: Actor) => this.cameras.main.startFollow(actor.sprite, true),
      wait: (ms) => this.wait(ms),
      cutTo: (zone, spawn) => this.goTo(zone, spawn, CEREMONY.fadeMs),
    };
  }

  /** The most recently pressed direction still held, so a new key wins over an old one. */
  private heldDirection(): Direction | null {
    let best: Direction | null = null;
    let bestAt = -Infinity;
    for (const dir of DIRECTIONS) {
      const at = this.actions.pressedAt(dir);
      if (at !== null && at > bestAt) {
        best = dir;
        bestAt = at;
      }
    }
    return best;
  }

  /** The sheet the shiki wears: laid down, the year it is worn out, once nobody has walked for a while. */
  private shikiPose(sheet: SheetKey): SheetKey {
    const { house } = progressOf(this);
    const tired = this.lags !== null && house !== null && this.stoodMs > this.lags.restMs;
    return tired ? TOMORROW.lies[house] : sheet;
  }

  /** Places a sprite on its walker and plays the matching walk or idle frame. */
  private show(
    sprite: Phaser.GameObjects.Sprite,
    sheet: SheetKey,
    walker: Walker,
    pace = this.pace,
  ): void {
    const { lag } = this;
    const x = walker.position.x + (lag?.x ?? 0);
    const y = walker.position.y + (lag?.y ?? 0);
    // Exact position for the logic, whole pixels of the art on screen: device-pixel
    // rounding alone would slide sprites by fractions of an art pixel.
    sprite.setPosition(snapToArt(x * TILE + TILE / 2), snapToArt(y * TILE + TILE / 2));
    // Lower on screen draws in front; tile layers stay at depth 0, below.
    sprite.setDepth(sprite.y);
    stand(sprite, sheet);

    if (walker.moving || lag !== null) {
      const key = walkKey(sheet, walker.facing, pace);
      const { anims } = sprite;
      if (anims.isPlaying && anims.getName() !== key) {
        // From one pace or way to another, the same leg goes on.
        anims.play({ key, startFrame: (anims.currentFrame?.index ?? 1) - 1 });
      } else anims.play(key, true);
    } else {
      sprite.anims.stop();
      if (sprite.texture.key !== sheet) sprite.setTexture(sheet);
      sprite.setFrame(SHEET_COLUMN[walker.facing]);
    }
  }

  private createWalkAnimations(sheet: SheetKey): void {
    const cycles = cyclesOf(sheet);
    for (const pace of PACES) {
      const { rows, fps } = cycles[pace];
      for (const dir of DIRECTIONS) {
        const key = walkKey(sheet, dir, pace);
        if (this.anims.exists(key)) continue;
        const frames = rows.map((row) => frameAt(SHEET_COLUMN[dir], row));
        this.anims.create({
          key,
          frames: this.anims.generateFrameNumbers(sheet, { frames }),
          frameRate: fps,
          repeat: -1,
        });
      }
    }
  }
}

function walkKey(sheet: SheetKey, dir: Direction, pace: Pace = 'walk'): string {
  return `${sheet}-${pace}-${dir}`;
}

function sameTile(a: TilePoint, b: TilePoint): boolean {
  return a.x === b.x && a.y === b.y;
}

/** The objects of a Tiled object layer, or none if the map has no such layer. */
function objectsOf(map: Phaser.Tilemaps.Tilemap, layer: string): unknown[] {
  return map.getObjectLayer(layer)?.objects ?? [];
}
