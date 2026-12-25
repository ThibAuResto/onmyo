import Phaser from 'phaser';
import {
  BATTLE_ONLY_SHEETS,
  cyclesOf,
  restOf,
  isSheetKey,
  SHEETS,
  sheetSize,
  standingOrigin,
  type SheetKey,
} from '../../data/characters';
import { CREATURE_REST, CREATURE_RISE, IDLE, PACES, SPEED, type Pace } from '../../data/gait';
import { CEREMONY } from '../../data/ceremony';
import { HOUSE_TYPES } from '../../data/houses';
import { TYPE_CHART } from '../../data/combat/types';
import { rivalHouse } from '../core/ceremony/ceremony';
import { isSpeciesId, lightOf, SPECIES, type SpeciesId } from '../../data/combat/creatures';
import { WILD_HINT } from '../../data/combat/wild';
import { isDialogueId, type DialogueId } from '../../data/dialogues';
import { DAY_KEYFRAMES, FIELD_MOON, SHINE, WINDOW_GLOW, EYES } from '../../data/lighting';
import { isZoneKey, START, ZONES, type ZoneDef, type ZoneKey } from '../../data/maps/zones';
import { groundOf, wornIn } from '../../data/seasons';
import { GREETING } from '../../data/snow';
import type { PropKey } from '../../data/maps/props';
import { NAMED_PARTS, PLACE_NAMES } from '../../data/places';
import { ATLAS, layZone } from '../story/layZone';
import type { Scenery } from '../core/world/scenery';
import { attendantsAfter } from '../core/ceremony/ceremony';
import type { ActionReader } from '../core/input/actions';
import { isPlainDay, lightAt, type DayClock } from '../core/lighting/dayCycle';
import type { Lantern, LanternLook } from '../core/lighting/lanterns';
import { Follower } from '../core/movement/Follower';
import { GridMover } from '../core/movement/GridMover';
import { frameTiles, tilesApart, type Direction, type TilePoint } from '../core/movement/Walker';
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
  type Npc,
  type TileArea,
} from '../core/world/zone';
import type { TrackId } from '../../data/music/tracks';
import { wantMusic } from '../audio/music';
import { moonIn, moonPools, type MoonPool } from '../core/world/moons';
import { STEP_SOUNDS } from '../../data/audio/sfx';
import { playSfx } from '../audio/playSfx';
import { SPELL_EFFECT } from '../../data/combat/spellEffects';
import { ACCENTS, WASHI_COLORS } from '../../data/ui/washi';
import { DEPARTURE } from '../../data/departure';
import { MARCH } from '../../data/march';
import { spellFrame, type SpellLook } from '../core/combat/spellEffect';
import { REVEAL, type Foot } from '../../data/traces';
import { printShown, printsOf, reachedByInk, revealReady, type Print } from '../core/world/traces';
import { musicFor } from '../core/audio/musicFor';
import { actionsOf } from '../input/installInput';
import { dayClockOf } from '../lighting/installDayClock';
import { CLIMAXES, climaxOf, type ClimaxDef, type ClimaxId } from '../../data/climax';
import { DUELS, duelOf, type DuelId } from '../../data/duels';
import { learnedDialogue, lessonOf, LESSONS, type LessonId } from '../../data/lessons';
import { EXAMS, examOf, examRequired, notReadyDialogue, type ExamId } from '../../data/exams';
import { examGaps } from '../core/story/exam';
import {
  BED,
  DETOURS,
  HAND_LANTERN,
  NIGHT_HOUR,
  NIGHT_STEPS,
  FILE_AWAY,
  PARTY,
  REVEAL_HINTS,
  UNEASY_STEPS,
  EVENINGS,
  type EveningDef,
  CAST,
  SKIPS,
  SOUGHT,
  type BeatId,
  type SpotDef,
  type StepId,
  type StoryDuel,
  type TimeSkip,
  type Casting,
  type Exchange,
  type Told,
  type Walk,
  TYPES_TEACHING,
} from '../../data/story';
import {
  heldBack,
  castIn,
  companionOf,
  decorIn,
  tracesIn,
  endingNow,
  tellingOf,
  objectiveOf,
  sceneIn,
  seasonNow,
  type SceneCue,
  spotAt,
  spotsIn,
  stepOf,
  storyDuelOf,
  toldNow,
  keptNow,
} from '../story/storyNow';
import { yearRecap } from '../story/yearRecap';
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
import { WORLD_SCENE } from './keys';
import { PROMPT_SCENE, type Prompt, type Spell, type PromptScene } from './PromptScene';
import { AirSky } from './AirSky';
import { addEffectSprite, playEffect, preloadEffects } from './effects';
import { HanabiSky } from './HanabiSky';
import { SnowSky } from './SnowSky';
import { drawInk, drawPrint, paintDabs } from './spellArt';
import { drawHandLantern, drawSpot } from './storyArt';
import { SAVE_MENU_SCENE } from './SaveMenuScene';
import { TEAM_SCENE } from './TeamScene';
import { TYPES_SCENE } from './TypesScene';
import { GARDEN } from '../../data/garden';
import { roam } from '../core/garden/roam';
import type { CaptureMethod } from '../core/combat/model';
import { fitWorldCamera, onScreenResize, snapToArt, TILE } from './screen';
import { emitZoneChange } from './gameEvents';
import { preloadWashi } from './washi';
import { pathLength, pointAlong, type Point } from '../core/movement/path';

/** Length of each half of a door transition (fade out, then fade in), in ms. */
const FADE_MS = 250;
/** White flash on the map when a fight starts, before its fade to black, in ms. */
const FIGHT_FLASH_MS = 200;
/** The slow fade to black after the year's last scene, before the time skip, in ms. */
const YEAR_END_FADE_MS = 1500;
/**
 * Lantern height over the ground, as a share of its radius. Our art has no
 * normal maps (flat ground): a higher light spreads a wider, softer pool.
 */
const LANTERN_HEIGHT = 0.5;
const DIRECTIONS: readonly Direction[] = ['up', 'down', 'left', 'right'];

/** Character sheets: one column per direction, a row by pose (data/gait.ts). */
const SHEET_COLUMNS = 4;
const SHEET_COLUMN: Record<Direction, number> = { down: 0, up: 1, left: 2, right: 3 };

/** Anything that walks the grid: where it stands, where it looks, whether it walks. */
interface Walker {
  readonly position: TilePoint;
  readonly facing: Direction;
  readonly moving: boolean;
}

/** An NPC of a zone: their sheet and dialogue are the game's, checked as the map is read. */
type ZoneNpc = Npc<SheetKey, DialogueId>;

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

const centreOf = (tile: TilePoint): Point => ({
  x: tile.x * TILE + TILE / 2,
  y: tile.y * TILE + TILE / 2,
});

/** A creature of the walled garden: its sprite, and the tile it is on or going to. */
interface Resident {
  readonly sprite: Phaser.GameObjects.Sprite;
  readonly sheet: SheetKey;
  readonly method: CaptureMethod;
  /** The player's, or a student's. */
  readonly own: boolean;
  tile: TilePoint;
}

/** A print Arawa may show, and how far it is from the caster, in world px. */
interface Shown {
  readonly foot: Foot;
  readonly name: string;
  readonly print: Print;
  readonly distance: number;
}

/** Someone who walks with the player, behind the shiki. */
interface Companion {
  readonly npc: ZoneNpc;
  readonly sprite: Phaser.GameObjects.Sprite;
  readonly follower: Follower;
}

/**
 * One zone from Tiled (outdoor, a house…): the player walks it tile by tile,
 * the shiki follows, the camera too. A door restarts the scene on another zone.
 */
export class WorldScene extends Phaser.Scene {
  private actions!: ActionReader;
  private mover!: GridMover;
  private follower!: Follower;
  /** Eyes in the dark, drawn again each frame. */
  private eyes: Phaser.GameObjects.Graphics | null = null;
  /** The wolf behind the player, while a scene holds him there. */
  private wolf: Actor | null = null;
  /** Who walks behind the shiki during this step (data/story.ts), if anyone. */
  private companion: Companion | null = null;
  private player!: Phaser.GameObjects.Sprite;
  private shiki!: Phaser.GameObjects.Sprite;
  private entry!: ZoneEntry;
  /**
   * What holds the player: a door taken (until the scene restarts), a dialogue,
   * a fight (until the world is back) or the save menu. One at a time.
   */
  private hold: Hold = 'free';
  private npcs: ZoneNpc[] = [];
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
  /** The bamboo across the ways the story keeps shut, on this map. */
  private barriers: Phaser.GameObjects.Image[] = [];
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
  /** The moon lying in each flooded field, at night. */
  private moons: { pool: MoonPool; image: Phaser.GameObjects.Image }[] = [];
  private lanterns: { lantern: Lantern; light: Phaser.GameObjects.Light }[] = [];
  /** What the hour lights, and whether it does now: not in broad daylight. */
  private lit = new Set<Lightable>();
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
  /** The first snow; null when none falls. */
  private snow: SnowSky | null = null;
  /** Petals, leaves and fireflies; null indoors. */
  private air: AirSky | null = null;
  /** The lantern the player carries on the story's nights, and its light: outdoors only. */
  private hand: { art: Phaser.GameObjects.Graphics; light: Phaser.GameObjects.Light } | null = null;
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
    this.npcSprites = new Map();
    this.idlers = new Map();
    this.wilds = [];
    this.wildSprites = new Map();
    this.shining.clear();
    this.residents = [];
    this.gates = [];
    this.wolf = null;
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
    this.barriers = [];
    this.ceremony = null;
    this.lanternLevel = 1;
    this.step = null;
    this.spots = [];
    this.spotArt = null;
    this.glint = null;
    this.hand = null;
    this.hanabi = null;
    this.snow = null;
    this.air = null;
    this.companion = null;
  }

  preload(): void {
    // The interface fonts come with the first zone, not on the first dialogue or fight.
    // Also reports any file that fails to load.
    preloadWashi(this);
    const { zone } = this.entry;
    // On a restart, keep what is already loaded; load only what the new zone adds.
    if (!this.cache.tilemap.exists(mapKey(zone))) {
      this.load.tilemapTiledJSON(mapKey(zone), ZONES[zone].map);
    }
    if (!this.textures.exists(SCENERY)) this.load.image(SCENERY, SCENERY_URL);
    preloadEffects(this, ['fire']);
    const ground = this.groundKey();
    if (!this.textures.exists(ground)) this.load.image(ground, `assets/gen/${ground}.png`);
    for (const [key, url] of Object.entries(SHEETS)) {
      if (!BATTLE_ONLY_SHEETS.has(key as SheetKey) && !this.textures.exists(key)) {
        const size = sheetSize(key as SheetKey);
        this.load.spritesheet(key, url, { frameWidth: size, frameHeight: size });
      }
    }
  }

  /** The ground of the zone, as this school year has it. */
  private groundKey(): string {
    return groundOf(this.entry.zone, seasonNow(progressOf(this)));
  }

  create(): void {
    this.actions = actionsOf(this);
    const { zone, spawn: spawnName, viaDoor } = this.entry;
    const map = this.make.tilemap({ key: mapKey(zone) });

    const progress = progressOf(this);
    this.step = stepOf(progress);
    this.evening = eveningAt(this.step);
    const { evening } = this;
    const inCourt = zone === PARTY.zone;
    if (evening?.lanterns !== undefined) this.lanternLevel = evening.lanterns;

    const scenery = layZone(zone, progress);
    this.ground = scenery;
    const drawn = this.showScenery(scenery);
    // Under whoever walks; unlit, it keeps its colour whatever the ambient.
    this.moons = moonPools(scenery, evening?.moon === true ? ['paddy', 'pond'] : ['paddy']).map(
      (pool) => ({
        pool,
        image: this.add.image(0, 0, SCENERY, FIELD_MOON.frames[0]).setDepth(-0.5),
      }),
    );

    this.npcs = parseNpcs(objectsOf(map, 'npcs'), TILE, {
      isSheet: isSheetKey,
      isDialogue: isDialogueId,
    });
    this.wilds = parseWilds(objectsOf(map, 'wilds'), TILE);
    for (const wild of this.wilds) {
      if (!isSpeciesId(wild.species)) throw new Error(`Wild "${wild.name}" has unknown species`);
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
      if ((inCourt && evening?.deserted === true) || roster.isCaptured(zone, wild.name)) return [];
      const hideout = roster.of(zone, wild.name)?.hideout;
      const at = this.hideouts.find((h) => h.wild === wild.name && h.name === hideout);
      return [at === undefined ? wild : { ...wild, tile: at.tile }];
    });

    // A challenger needs a shiki to face: before the ceremony, they are not there yet.
    if (progress.shiki === null) {
      this.npcs = this.npcs.filter((npc) => duelOf(zone, npc.name, progress.year) === null);
    }
    // The ceremony over, its attendants leave the shrine or say something else (#191).
    if (zone === CEREMONY.zone && progress.house !== null) {
      this.npcs = attendantsAfter(this.npcs, CEREMONY.afterwards);
    }
    // The climax's creature waits for both spells, learned at the first lesson, and only once.
    this.npcs = this.npcs.filter((npc) => {
      const climax = climaxOf(zone, npc.name);
      return climax === null || this.climaxWaits(climax);
    });
    this.storyPlaces = parseMarks(objectsOf(map, 'story'), TILE);
    this.npcs = castIn(zone, this.npcs, this.storyPlaces, progress);
    // An NPC or a wild creature stands on its tile: nobody walks through.
    const isBlocked = (x: number, y: number): boolean =>
      this.ground?.blocks(x, y) !== false ||
      npcAt(this.npcs, { x, y }) !== null ||
      wildAt(this.wilds, { x, y }) !== null;
    this.isBlocked = isBlocked;
    this.isCovered = scenery.hides;

    const doors = parseDoors(objectsOf(map, 'doors'), TILE);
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

    this.follower = new Follower({
      tileX: placed.shiki.x,
      tileY: placed.shiki.y,
      facing: spawn.facing,
      onStepStart: (from) => this.companion?.follower.follow(from),
    });
    this.mover = new GridMover({
      tileX: placed.player.x,
      tileY: placed.player.y,
      facing: spawn.facing,
      isBlocked,
      // The shiki walks only where the player walked: no wall in its way.
      onStepStart: (from) => this.follower.follow(from),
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
          this.leaveThrough(door);
          return true;
        }
        const scene = sceneIn(this.entry.zone, progressOf(this), 'step');
        const area = this.storyPlaces.get(scene?.area ?? '');
        if (area !== undefined && inArea(area, tile)) {
          void this.playScene('step');
          return true;
        }
        // An act of the ceremony stops the player where it starts.
        return this.ceremony?.stepOn(tile) ?? false;
      },
    });

    // Every sheet on the map may walk: the player, any shiki, the ceremony's rival.
    for (const key of Object.keys(SHEETS) as SheetKey[]) {
      if (!BATTLE_ONLY_SHEETS.has(key)) this.createWalkAnimations(key);
    }
    this.playerSheet = playerSheet(progress.avatar);
    this.shikiSheet = progress.shiki === null ? null : SPECIES[progress.shiki].sheet;
    for (const npc of this.npcs) {
      const { x, y } = npc.tile;
      const sprite = this.addCharacter(npc.sheet, x * TILE + TILE / 2, y * TILE + TILE / 2);
      sprite.setFrame(SHEET_COLUMN[npc.facing]).setDepth(sprite.y);
      this.wade(sprite, npc.tile);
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
    this.shiki.setVisible(this.shikiSheet !== null);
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
    this.setUpLighting(scenery.lights, lit);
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
    if (inCourt && evening?.fireworks === true) this.hanabi = new HanabiSky(this);
    if (ZONES[zone].outdoors) {
      if (this.isSnowing()) this.snow = new SnowSky(this);
      this.air = new AirSky(this, zone, wornIn(zone, seasonNow(progress)));
      this.light(this.air.drifting);
    }
    if (zone === GARDEN.zone) {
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
    // hears it first, on the save menu, then the ceremony starts once it closes.
    const begin = (): void => {
      this.ceremony?.start();
      void this.playScene();
    };
    if (autoSaveOf(this).notice() !== null) this.openSaveMenu(begin);
    else begin();
  }

  override update(_time: number, delta: number): void {
    this.pace = this.hold === 'free' && this.actions.isDown('run') ? 'run' : 'walk';
    const tiles = frameTiles(delta, SPEED[this.pace]);
    // Player first: its new step feeds the shiki's trail this same frame.
    this.mover.update(tiles, this.hold === 'free' && !this.casting ? this.heldDirection() : null);
    this.follower.update(tiles);
    this.companion?.follower.update(tiles);
    // Another tab took the slot (#162), or a write failed (#172): said as soon as the player is free.
    if (this.hold === 'free' && !this.mover.moving && autoSaveOf(this).notice() !== null) {
      this.openSaveMenu();
    }
    // After the step: reaching a door this frame holds the player already.
    this.openWindow();
    if (this.mover.moving) this.walked = true;
    const step = stepOf(progressOf(this));
    if (step !== this.step) {
      this.step = step;
      // Only what an evening turns into: the one to come waits for the next map.
      if (this.evening !== null) this.evening = eveningAt(step) ?? this.evening;
      this.openWays();
      this.showSpots();
      this.joinCompanion(this.mover.facing);
    }
    const prompts = this.scene.get<PromptScene>(PROMPT_SCENE);
    prompts.show(this.promptNow());
    prompts.spell(this.spellNow());
    prompts.note(this.hold === 'free' ? objectiveOf(progressOf(this)) : null);
    if (autoSaveOf(this).takeWritten()) prompts.saved();
    prompts.where(this.hold === 'free' ? this.placeNow() : null);
    if (this.shikiSheet !== null) this.show(this.shiki, this.shikiSheet, this.follower);
    if (this.companion !== null) {
      const { npc, sprite, follower } = this.companion;
      this.show(sprite, npc.sheet, follower);
    }
    this.show(this.player, this.playerSheet, this.mover);
    this.breathe();
    this.applyDaylight();
    this.drawEyes();
    this.runInk(delta);
    this.runSpell(delta);
    // None once the moon is veiled.
    this.hanabi?.update(delta, eveningAt(this.step)?.fireworks === true);
    this.snow?.update(delta, this.isSnowing());
    this.air?.update(delta, this.firefliesNow());
    // Through the flash and the fade before a fight, its own track stays asked for.
    if (this.hold !== 'fighting') wantMusic(this, this.musicNow());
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
  private setUpLighting(lanterns: readonly Lantern[], lit: readonly Lightable[]): void {
    if (!ZONES[this.entry.zone].outdoors) {
      // The manager outlives a scene restart: a door from outdoors leaves it on.
      this.lights.disable();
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
    const ground = this.add.image(0, 0, this.groundKey()).setOrigin(0).setDepth(-1);
    return [
      ground,
      ...scenery.placed.map(({ frame, x, y, depth, lit, fire }) => {
        const image = this.add.image(x, y, SCENERY, frame).setOrigin(0).setDepth(depth);
        // No setLighting on it: it keeps its own colour whatever the ambient.
        if (lit !== null) {
          this.glows.push(
            this.add
              .image(x, y, SCENERY, lit)
              .setOrigin(0)
              .setDepth(depth + 0.5),
          );
        }
        // Nor on a fire: it lights itself.
        if (fire !== null) {
          const burning = addEffectSprite(this).setDepth(depth + 0.5);
          playEffect(burning, 'fire', { at: fire });
          this.fires.push(burning);
        }
        if (frame === BARRIER) this.barriers.push(image);
        if (frame === DEPARTURE.gate) {
          this.gates.push(image);
          // The second time, nobody shut them again: one follows.
          const step = stepOf(progressOf(this));
          if (step !== null && FILE_AWAY.has(step)) image.setFrame('gardenGateOpen');
        }
        return image;
      }),
    ];
  }

  /** Ambient colour and lantern brightness for the clock's hour. */
  private applyDaylight(): void {
    if (this.clock === null) return;
    const now = lightAt(this.hourOf(this.clock), DAY_KEYFRAMES);
    const { ambient, lanterns } = now;
    this.night = lanterns;
    const dark = !isPlainDay(now);
    if (dark !== this.dark) {
      this.dark = dark;
      for (const object of this.lit) object.setLighting(dark);
    }
    this.lights.setAmbientColor(ambient);
    for (const { lantern, light } of this.lanterns) {
      light.intensity = lantern.intensity * lanterns * this.lanternLevel;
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
    return this.isStoryNight() ? NIGHT_HOUR : clock.hour;
  }

  /** The zone's track at this hour; the year's last evening has its own, indoors too. */
  private musicNow(): TrackId {
    if (this.evening !== null) return this.evening.music;
    return musicFor(this.entry.zone, this.hourOf(dayClockOf(this)));
  }

  /** A way the story just opened: its bamboo goes at once, not on the next visit. */
  private openWays(): void {
    if (this.barriers.length === 0) return;
    const { zone } = this.entry;
    const progress = progressOf(this);
    if (decorIn(zone, progress).some(([prop]) => prop === BARRIER)) return;
    this.ground = layZone(zone, progress);
    for (const image of this.barriers) image.destroy();
    this.barriers = [];
  }

  private isSnowing(): boolean {
    return this.evening?.snowing === true;
  }

  /** How much the fireflies show, from 0 to 1: with the dark, but never while the story has the night. */
  private firefliesNow(): number {
    if (this.ceremony !== null || this.isStoryNight() || this.evening !== null) return 0;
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
    light.intensity = held ? HAND_LANTERN.intensity : 0;
    // Put away, it takes no part in the sums.
    light.setVisible(held);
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
    light.x = x;
    light.y = y;
  }

  /** Opens at most one window this frame: dialogue, fight or menu (#123). */
  private openWindow(): void {
    const { tile, facing } = this.mover;
    const front = tileInFront(tile, facing);
    const confirm = this.actions.justPressed('confirm');
    if (this.actions.justPressed('reveal')) {
      const spell = this.spellNow();
      if (spell?.ready === 1) this.casting = true;
      else if (spell !== null) this.scene.get<PromptScene>(PROMPT_SCENE).refuse();
    }
    if (this.casting && !this.mover.moving) {
      this.casting = false;
      if (this.mayReveal()) {
        void this.reveal();
        return;
      }
    }
    const opening = chooseOpening({
      hold: this.hold,
      moving: this.mover.moving,
      confirm,
      menu: this.actions.justPressed('menu'),
      npc: confirm ? this.someoneAt(front) : null,
      wild: confirm ? wildAt(this.wilds, front) : null,
      spot: confirm ? spotAt(this.spots, [front, tile]) : null,
    });
    if (opening?.kind === 'talk') this.talkTo(opening.npc, facing);
    else if (opening?.kind === 'fight') this.fight(opening.wild, facing);
    else if (opening?.kind === 'look') void this.look(opening.spot);
    else if (opening?.kind === 'menu') this.openSaveMenu();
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
    if (this.hold !== 'free' || this.mover.moving) return null;
    // Someone in front would hide the one key the player has yet to learn.
    if (this.step !== null && REVEAL_HINTS.has(this.step) && this.mayReveal())
      return { items: [{ action: 'reveal', label: 'prompt.reveal' }], at: 'bottom' };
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

  /** The spell in the corner, once learned: how near it is to being ready, or that it found nothing (#335). */
  private spellNow(): Spell | null {
    if (this.hold !== 'free' || !progressOf(this).knows('reveal')) return null;
    if (this.ink === null) return { label: 'prompt.spell', ready: 1 };
    const { ms, found } = this.ink;
    const nothing = !found && ms >= REVEAL.runMs;
    return { label: nothing ? 'prompt.nothing' : 'prompt.spell', ready: revealReady(ms) };
  }

  /** Arawa is learned, and its last ink is dry. */
  private mayReveal(): boolean {
    return this.spellNow()?.ready === 1;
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
    const found = prints.some((p) => reachedByInk(p.distance));
    this.ink = { art, ms: 0, from, prints, found };
    const near = new Set(
      prints.filter((p) => p.distance < REVEAL.reach * TILE * 0.7).map((p) => p.name),
    );
    const scene = sceneIn(this.entry.zone, progressOf(this), 'reveal');
    if (scene?.revealed === undefined || !near.has(scene.revealed)) return;
    this.hold = 'talking';
    await this.wait(REVEAL.runMs + 900);
    await this.playScene('reveal');
    this.release('talking');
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
    const beside = this.companion;
    if (beside !== null && !beside.follower.moving && sameTile(beside.follower.tile, tile))
      return beside.npc;
    return npcAt(this.npcs, tile);
  }

  /** Whoever walks with the player this step falls in behind the shiki, from where they stood if they were there. */
  private joinCompanion(facing: Direction): void {
    const def = companionOf(progressOf(this));
    if (this.companion?.npc.name === def?.npc) return;
    this.companion?.sprite.destroy();
    this.companion = null;
    if (def === null) return;
    const found = this.npcs.find((npc) => npc.name === def.npc);
    if (found !== undefined) this.removeNpc(def.npc);
    const tile = found?.tile ?? { ...this.follower.tile };
    const sprite = this.addCharacter(def.sheet, 0, 0);
    this.light(sprite);
    const npc: ZoneNpc = {
      name: def.npc,
      tile,
      facing: found?.facing ?? facing,
      sheet: def.sheet,
      dialogue: toldNow(def.dialogue, progressOf(this)),
    };
    const follower = new Follower({
      tileX: tile.x,
      tileY: tile.y,
      facing: npc.facing,
      walksBack: 4,
    });
    this.companion = { npc, sprite, follower };
    this.show(sprite, npc.sheet, follower);
  }

  /** Opens the NPC's dialogue; they turn to face the player. */
  private talkTo(npc: ZoneNpc, facing: Direction): void {
    if (npc === this.companion?.npc) {
      this.companion.follower.turn(opposite(facing));
      this.hold = 'talking';
      // Their words follow the story, even in a zone they never left.
      const told = companionOf(progressOf(this))?.dialogue ?? npc.dialogue;
      void this.say({ id: toldNow(told, progressOf(this)) }).then(() => this.release('talking'));
      return;
    }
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
    // On the story's nights and around them, what is going on comes before the usual business.
    const telling = tellingOf(zone, npc.name, progress);
    if (telling !== null) {
      this.hold = 'talking';
      void this.converse(telling).then(() => {
        if (telling.beat !== undefined) this.live(telling.beat);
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
    const lesson = lessonOf(zone, npc.name, progress.year);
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
      if (reply.wolf !== undefined) await this.wolfDoes(reply.wolf);
      if (reply.morale !== undefined) progressOf(this).morale.shift(reply.morale);
      if (reply.beat !== undefined) this.live(reply.beat);
      if (reply.then !== undefined) await this.say({ id: reply.then });
    }
  }

  /** The keeper of the garden shows the team, whatever they said; else the story may go on. */
  private afterTalk(npc: ZoneNpc): void {
    if (this.entry.zone === GARDEN.zone && npc.name === GARDEN.keeper) {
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
    this.scene.get(TEAM_SCENE).events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.fillGarden();
      void autoSaveOf(this).save();
      this.release('menu');
    });
    this.scene.launch(TEAM_SCENE);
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

  /** Puts the creatures out of the team in the garden, the latest captured first. */
  private fillGarden(home = false): void {
    for (const { sprite } of this.residents) sprite.destroy();
    this.residents = [];
    const area = this.storyPlaces.get(GARDEN.area);
    if (area === undefined) return;
    const { bonds, team } = progressOf(this);
    const leaving = DEPARTURE.steps.some((step) => step === this.step);
    const out = bonds
      .filter((_, i) => !team.includes(i))
      .slice(-(leaving ? DEPARTURE.own : GARDEN.shown))
      .map(({ species, method }) => ({ species, method, own: true }));
    const tiles = Array.from({ length: area.width * area.height }, (_, i) => ({
      x: area.x + (i % area.width),
      y: area.y + Math.floor(i / area.width),
    }));
    // The students' own rest there too, from year 2 on.
    // They are gone again, the nights one follows them.
    // Those that come home by themselves are not there before they do (`returns`).
    const awaited = sceneIn(GARDEN.zone, progressOf(this), 'enter')?.returns;
    const coming = !home && awaited !== undefined && awaited === endingNow(progressOf(this));
    const away = coming || (this.step !== null && FILE_AWAY.has(this.step));
    const usual = progressOf(this).year > 1 && !away ? GARDEN.school : [];
    const students = leaving ? DEPARTURE.file : usual;
    const school = students.map((s) => ({ ...s, own: false }));
    const shown = leaving ? out.length + school.length : GARDEN.shown;
    for (const { species, method, own } of [...out, ...school].slice(0, shown)) {
      const free = tiles.filter(this.gardenFree);
      const tile = free[Math.floor(Math.random() * free.length)];
      if (tile === undefined) return;
      const x = tile.x * TILE + TILE / 2;
      const y = tile.y * TILE + TILE / 2;
      const sprite = this.add.sprite(x, y, SPECIES[species].sheet, SHEET_COLUMN.down).setDepth(y);
      this.idles(sprite);
      this.light(sprite);
      this.shine(sprite, species);
      this.residents.push({ sprite, sheet: SPECIES[species].sheet, tile, method, own });
    }
  }

  /** Each creature of the garden takes a step: towards the player, or away (GAME_DESIGN.md §5.4). */
  private stirGarden(): void {
    // Nothing moves any more: they are about to leave.
    if (this.hold === 'talking' && this.step !== null && DEPARTURE.steps.at(-1) === this.step)
      return;
    const area = this.storyPlaces.get(GARDEN.area);
    const inside = area !== undefined && inArea(area, this.mover.tile);
    const uneasy = this.step !== null && UNEASY_STEPS.has(this.step);
    // The one the lesson is about, until someone takes care of it.
    const sick = this.standing(GARDEN.patient)?.sprite;
    if (sick !== undefined && !this.soothed) this.tremble(sick);
    for (const resident of this.residents) {
      const { sprite, tile, method } = resident;
      if (uneasy) {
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

  /** Opens the save menu over the world; the player waits until it closes, then `after` runs. */
  private openSaveMenu(after?: () => void): void {
    this.hold = 'menu';
    this.scene.get(SAVE_MENU_SCENE).events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.release('menu');
      after?.();
    });
    this.scene.launch(SAVE_MENU_SCENE);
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
      await this.say({ id: toldNow(spot.dialogue, progressOf(this)) });
      if (spot.endsYear !== undefined) {
        await this.endYear(spot.endsYear);
        return;
      }
      if (spot.board === true) {
        this.openTypes();
        return;
      }
      if (spot.beat === undefined) return;
      if (spot.skip !== undefined) {
        await this.timeSkip(spot.skip, spot.beat);
        return;
      }
      const { beat } = spot;
      const progress = progressOf(this);
      // What the step had to be found, before this one ends it.
      const step = stepOf(progress);
      this.live(beat);
      const sought = step === null ? undefined : SOUGHT[step];
      if (sought?.done === undefined || !sought.beats.includes(beat)) return;
      if (sought.beats.every((b) => progress.has(b))) await this.say({ id: sought.done });
    } finally {
      this.release('talking');
    }
  }

  /** Keeps a moment of the story, saved at once. */
  private live(beat: BeatId): void {
    progressOf(this).live(beat);
    this.showSpots();
    void autoSaveOf(this).save();
  }

  /** The scene that plays by itself as the player comes in during a step (data/story.ts), if any. */
  private async playScene(how: SceneCue = 'enter'): Promise<void> {
    const scene = sceneIn(this.entry.zone, progressOf(this), how);
    if (scene === null || this.ceremony !== null) return;
    this.hold = 'talking';
    try {
      if (how === 'enter') await this.wait(FADE_MS);
      if (scene.veil === true) await this.veilMoon();
      if (scene.enters !== undefined) await this.walkIn(scene.enters);
      if (scene.wolf === true) await this.wolfBehind();
      await this.converse(scene);
      if (scene.bolts !== undefined) await this.walkIn(scene.bolts);
      if (scene.passes === true) await this.filePasses();
      if (scene.returns !== undefined && scene.returns === endingNow(progressOf(this))) {
        await this.filePasses(true);
        this.fillGarden(true);
      }
      if (scene.act === 'departure') await this.departure();
      if (scene.act === 'guardian') await this.greetGuardian();
      // A scene that ends on black keeps its beat there.
      const { endsYear } = scene;
      if (scene.skip === undefined && endsYear === undefined) this.live(scene.beat);
      if (scene.leaves !== undefined) await this.walkOff(scene.leaves);
      if (scene.then !== undefined) await this.say({ id: scene.then });
      if (scene.skip !== undefined) await this.timeSkip(scene.skip, scene.beat);
      if (endsYear !== undefined) await this.endYear(endsYear, scene.beat);
    } finally {
      this.release('talking');
    }
  }

  /**
   * The harvest moon (docs/year-2.md): the creatures of the garden turn their
   * backs to it, the gate opens from the inside and they leave in file, west.
   * Sensei Hoshi stops the most. The player's own never leave.
   */
  private async departure(): Promise<void> {
    const D = DEPARTURE;
    const camera = this.cameras.main;
    const pan = ({ x, y }: TilePoint, ms: number): void => {
      camera.pan((x + 0.5) * TILE, (y + 0.5) * TILE, ms, 'Sine.easeInOut');
    };
    camera.stopFollow();
    pan(D.looks.garden, 900);
    await this.wait(1000);
    for (const { sprite } of this.residents) sprite.setFrame(SHEET_COLUMN.left);
    await this.wait(600);
    await this.say({ id: D.says.turnBack });

    const students = this.residents.filter((r) => !r.own);
    this.residents = this.residents.filter((r) => r.own);
    for (const { sprite, method } of students) if (method === 'bind') this.dropOfuda(sprite);
    await this.wait(900);
    playSfx(this, 'door');
    for (const gate of this.gates) gate.setFrame('gardenGateOpen');
    await this.say({ id: D.says.gateOpens });

    const { x, y } = D.way;
    const inside = { x, y: y + 3 };
    const file = students
      .map(({ sprite, sheet, tile }) => ({ actor: { sprite, sheet }, tile }))
      .sort((a, b) => tilesApart(a.tile, inside) - tilesApart(b.tile, inside));
    /** Out of the garden, then along the road to there. */
    const way = (from: TilePoint, to: number): TilePoint[] => [
      { x, y: from.y },
      { x, y },
      { x: to, y },
    ];
    const setOff = async (i: number): Promise<void> => this.wait(i * D.everyMs);
    const past = file.slice(0, D.passing).map(async ({ actor, tile }, i) => {
      await setOff(i);
      await this.walk(actor, way(tile, D.line - 1), D.speed);
      // Nobody waits for them any more.
      void this.walk(actor, [{ x: D.out, y }], D.speed);
    });
    const held = file.slice(D.passing).map(async ({ actor, tile }, i) => {
      await setOff(D.passing + 1 + i);
      await this.walk(actor, way(tile, D.line + 1 + (i + 1) * D.gap), D.speed);
    });
    pan(D.looks.road, 2600);
    // Mio's own, out of her sleeve or from behind her, is the last to get through.
    const mio = this.standing('mio');
    const hers = this.standing('mioHayute');
    if (mio !== null) {
      const from = hers?.tile ?? mio.tile;
      const actor = hers ?? this.addActor('hayute', from);
      if (hers === null) mio.sprite.setTexture('mio', mio.sprite.frame.name);
      else this.dropOfuda(hers.sprite);
      past.push(
        setOff(D.passing).then(async () => {
          await this.walk(
            actor,
            [
              { x: from.x, y },
              { x: D.line - 1, y },
            ],
            D.speed,
          );
          void this.walk(actor, [{ x: D.out, y }], D.speed);
        }),
      );
    }
    // Ren goes after them, and nobody sees him go.
    const ren = this.standing('rival');
    await Promise.all(past);
    if (ren !== null) void this.walk(ren, [{ x: D.out, y: y - 1 }], 4);

    const hoshi = this.standing('sensei');
    if (hoshi !== null) {
      await this.walk(hoshi, [{ x: D.line, y }], 5);
      hoshi.sprite.setFrame(SHEET_COLUMN.right);
      const first = file[D.passing]?.actor.sprite;
      if (first !== undefined) {
        playSfx(this, 'bound');
        await this.castAt({ method: 'bind', landed: true, held: true }, hoshi.sprite, first);
      }
    }
    await Promise.all(held);
    await this.say({ id: D.says.stops });
    await this.say({ id: D.says.thanks });
    await this.say({ id: toldNow(D.says.mio, progressOf(this)) });
  }

  /**
   * The rival walks up to his guardian and asks what he kept since the hearth
   * (docs/rival.md): no answer, but a long look, and three rounds in the snow.
   */
  private async greetGuardian(): Promise<void> {
    const { house } = progressOf(this);
    const { companion } = this;
    if (house === null || companion === null) return;
    const name = CEREMONY.guardians[rivalHouse(house, HOUSE_TYPES, TYPE_CHART)].npc;
    const guardian = this.standing(name);
    if (guardian === null) return;
    const { speed, silenceMs, lookMs, melts, meltMs, says } = GREETING;
    const { x, y } = guardian.tile;
    // He leaves the player's side, then comes back behind the shiki.
    this.companion = null;
    const ren = { sprite: companion.sprite, sheet: companion.npc.sheet };
    const back = companion.follower.tile;
    this.mover.turn('up');
    // Round the player and the shiki, then along the row before them: nothing stands on it.
    const aside = back.x + (x < back.x ? -1 : 1);
    const way = [
      { x: aside, y: back.y },
      { x: aside, y: y + 2 },
      { x, y: y + 2 },
    ];
    await this.walk(ren, way, speed);
    ren.sprite.setFrame(SHEET_COLUMN.up);
    await this.say({ id: says.asks });
    await this.wait(silenceMs);
    guardian.sprite.setFrame(SHEET_COLUMN.down);
    await this.wait(lookMs);
    await this.say({ id: says.looks });
    for (const melt of melts) {
      const round = this.add
        .image(guardian.sprite.x + melt.x, guardian.sprite.y + melt.y, SCENERY, 'snowMelt')
        .setDepth(-0.5)
        .setAlpha(0);
      this.light(round);
      this.tweens.add({ targets: round, alpha: 1, duration: meltMs });
      await this.wait(meltMs);
    }
    await this.say({ id: says.breath });
    await this.walk(ren, [...way.slice(0, -1).reverse(), back], speed);
    this.companion = companion;
  }

  /** The last of the file leave the garden again, one behind the other, and nobody stops them; or come `back`. */
  private async filePasses(back = false): Promise<void> {
    const { sheets, speed, everyMs } = MARCH.file;
    const [from, ...path] = back ? MARCH.file.back : MARCH.file.way;
    await Promise.all(
      sheets.map(async (sheet, i) => {
        await this.wait(i * everyMs);
        const actor = this.addActor(sheet, from);
        await this.walk(actor, path, speed);
        actor.sprite.destroy();
      }),
    );
  }

  /** The wolf comes up behind the player, on the old path, and stops when they do. */
  private async wolfBehind(): Promise<void> {
    const { from, stops, speed, stepMs } = MARCH.wolf;
    const wolf = this.addActor('okuro', from);
    this.wolf = wolf;
    this.mover.turn('left');
    this.companion?.follower.turn('left');
    const steps = this.time.addEvent({
      delay: stepMs,
      loop: true,
      startAt: stepMs,
      callback: () => playSfx(this, 'stepEarth'),
    });
    await this.walk(wolf, [stops], speed);
    steps.remove();
  }

  /** As in the tale: whoever sits down has him sit; whoever runs is outrun, and waited for. */
  private async wolfDoes(what: 'sits' | 'leaps'): Promise<void> {
    const { wolf } = this;
    if (wolf === null) return;
    this.wolf = null;
    const { sprite } = wolf;
    if (what === 'sits') {
      await this.wait(500);
      sprite.setTexture('okuroSit', SHEET_COLUMN.right);
      await this.wait(1400);
      await this.say({ id: MARCH.wolf.says.sits });
      sprite.setTexture('okuro', SHEET_COLUMN.right);
      // One looks away, and he is no longer there.
      await this.gone(sprite);
      return;
    }
    const { to, height, ms } = MARCH.wolf.leap;
    const [x0, y0] = [sprite.x, sprite.y];
    const [x1, y1] = [to.x * TILE + TILE / 2, to.y * TILE + TILE / 2];
    playSfx(this, 'stepEarth');
    // In the air he holds his stride, and his breath.
    this.idlers.delete(sprite);
    sprite.setFrame(frameAt(SHEET_COLUMN.right, 1));
    await new Promise<void>((resolve) => {
      this.tweens.addCounter({
        from: 0,
        to: 1,
        duration: ms,
        onUpdate: (counter) => {
          const t = counter.getValue() ?? 0;
          const ground = y0 + (y1 - y0) * t;
          const up = Math.sin(Math.PI * t) * height;
          sprite.setPosition(snapToArt(x0 + (x1 - x0) * t), snapToArt(ground - up)).setDepth(y0);
        },
        onComplete: () => resolve(),
      });
    });
    playSfx(this, 'stepEarth');
    sprite.setDepth(sprite.y).setFrame(SHEET_COLUMN.down);
    this.idlers.set(sprite, 0);
    this.mover.turn('up');
    this.companion?.follower.turn('right');
    await this.wait(700);
    await this.say({ id: MARCH.wolf.says.leaps });
    await this.walk(wolf, MARCH.wolf.off, MARCH.wolf.offSpeed);
    await this.gone(sprite);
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

  /** Someone of the zone, with their sprite. */
  private standing(
    name: string,
  ): (Actor & { readonly npc: ZoneNpc; readonly tile: TilePoint }) | null {
    const npc = this.npcs.find((n) => n.name === name);
    const sprite = npc === undefined ? undefined : this.npcSprites.get(npc);
    if (npc === undefined || sprite === undefined) return null;
    return { npc, sprite, sheet: npc.sheet, tile: npc.tile };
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

  /** The ofuda of a bound creature comes off by itself, and falls. */
  private dropOfuda({ x, y, depth }: Phaser.GameObjects.Sprite): void {
    const paper = this.add.graphics({ x: x - 3, y: y - 10 }).setDepth(depth + 0.5);
    paper.fillStyle(WASHI_COLORS.ink, 1).fillRect(-1, -1, 8, 12);
    paper.fillStyle(WASHI_COLORS.paper, 1).fillRect(0, 0, 6, 10);
    paper.fillStyle(ACCENTS.firstYear, 1).fillRect(2, 2, 2, 5);
    this.tweens.add({ targets: paper, x: x + 5, duration: 260, yoyo: true, repeat: 1 });
    this.tweens.add({
      targets: paper,
      y: y + 10,
      duration: 900,
      ease: 'Sine.easeIn',
      onComplete: () => paper.setDepth(0.4),
    });
  }

  /** The moon veils itself: the lanterns falter, and stay low. */
  private async veilMoon(): Promise<void> {
    for (const level of [0.5, 0.9, 0.3, 0.6, 0.15, PARTY.veiled]) {
      this.lanternLevel = level;
      this.applyDaylight();
      await this.wait(140);
    }
  }

  /** Someone comes in through the map's points, and stands on the last one, as the cast has them. */
  private async walkIn({ npc: name, by, speed }: Walk): Promise<void> {
    const cast = CAST.find(
      (c) => c.zone === this.entry.zone && c.npc === name && by.at(-1) === c.point,
    );
    const [from, ...path] = by.flatMap((point) => this.storyPlaces.get(point) ?? []);
    const end = path.at(-1);
    if (cast === undefined || from === undefined || end === undefined) return;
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
  private async timeSkip(id: keyof typeof SKIPS, beat: BeatId): Promise<void> {
    const { lines, hour, to = BED }: TimeSkip = SKIPS[id];
    await this.fadeOut(YEAR_END_FADE_MS / 2);
    progressOf(this).live(beat);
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

  /**
   * The climax (data/climax.ts, docs/story.md): the meeting, and on « yes »
   * the fight. A loss keeps nothing: it waits, at full HP. Once soothed or
   * repelled, it leaves the map for good; the fight has already kept the ending.
   */
  private async meet(id: ClimaxId, npc: ZoneNpc): Promise<void> {
    const climax = CLIMAXES[id];
    this.hold = 'talking';
    try {
      if ((await this.say({ id: climax.meet })) !== climax.accept) {
        await this.say({ id: climax.declined });
        return;
      }
      const end = await this.battle({ kind: 'climax', climax: id }, 'talking');
      if (end === undefined) return;
      if (end.outcome !== 'soothed' && end.outcome !== 'repelled') {
        await this.say({ id: climax.lost });
        return;
      }
      this.removeNpc(npc.name);
      await this.say({ id: climax.ended[end.outcome] });
      // The place as the ending leaves it: who lies down there, and who has gone.
      const { after }: ClimaxDef = climax;
      if (after !== undefined) {
        await this.fadeOut(YEAR_END_FADE_MS / 2);
        this.goTo(climax.zone, after, 0);
      }
    } finally {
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
    const exam = EXAMS[id];
    const progress = progressOf(this);
    this.hold = 'talking';
    try {
      const gaps = examGaps(examRequired(exam.year), {
        taught: (lesson) => this.isTaught(lesson),
        caught: progress.bonds.map((bond) => bond.species),
        ended: (climax) => progress.endingOf(climax) !== null,
      });
      if (gaps.length > 0) {
        await this.say({ def: notReadyDialogue(id, gaps) });
        return;
      }
      if ((await this.say({ id: exam.ready })) !== exam.accept) {
        await this.say({ id: exam.declined });
        return;
      }
      const end = await this.battle({ kind: 'exam', exam: id }, 'talking');
      if (end === undefined) return;
      if (end.outcome !== 'captured') {
        await this.say({ id: end.outcome === 'lost' ? exam.failed : exam.knockedOut });
        return;
      }
      // Kept at once, so a tab closed now does not ask for the exam again.
      this.live(exam.beat);
      await this.say({ id: exam.passed });
      await this.timeSkip(exam.skip, exam.beat);
    } finally {
      // Whatever happened, the player walks again; after a pass, the next zone takes over.
      this.release('talking');
    }
  }

  /** The year's last scene is over: its recap on black, then the next year's start. */
  private async endYear(id: ExamId, beat?: BeatId): Promise<void> {
    const { interlude, arrival, arrivalHour } = EXAMS[id];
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
    wantMusic(this, start.kind === 'climax' ? 'climax' : 'battle');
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

  /** Someone holds the player back on the doorstep, with a word: they turn around (#340). */
  private async holdBack(dialogue: DialogueId): Promise<void> {
    this.hold = 'talking';
    this.mover.turn(opposite(this.mover.facing));
    await this.say({ id: dialogue });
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
        : DETOURS.find((d) => d.from === from && d.to === door.to);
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
      dimLanterns: (level) => {
        this.lanternLevel = level;
        this.applyDaylight();
      },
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

  /** Places a sprite on its walker and plays the matching walk or idle frame. */
  private show(sprite: Phaser.GameObjects.Sprite, sheet: SheetKey, walker: Walker): void {
    const { x, y } = walker.position;
    // Exact position for the logic, whole pixels of the art on screen: device-pixel
    // rounding alone would slide sprites by fractions of an art pixel.
    sprite.setPosition(snapToArt(x * TILE + TILE / 2), snapToArt(y * TILE + TILE / 2));
    // Lower on screen draws in front; tile layers stay at depth 0, below.
    sprite.setDepth(sprite.y);
    stand(sprite, sheet);

    if (walker.moving) {
      const key = walkKey(sheet, walker.facing, this.pace);
      const { anims } = sprite;
      if (anims.isPlaying && anims.getName() !== key) {
        // From one pace or way to another, the same leg goes on.
        anims.play({ key, startFrame: (anims.currentFrame?.index ?? 1) - 1 });
      } else anims.play(key, true);
    } else {
      sprite.anims.stop();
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

const frameAt = (column: number, row: number): number => column + row * SHEET_COLUMNS;

/** Where in its character sheet the frame a sprite shows is. */
function cellOf(sprite: Phaser.GameObjects.Sprite): { column: number; row: number } {
  const frame = Number(sprite.frame.name);
  return { column: frame % SHEET_COLUMNS, row: Math.floor(frame / SHEET_COLUMNS) };
}

/** Stands a sprite on its tile, whatever the size of its frame. */
function stand(sprite: Phaser.GameObjects.Sprite, sheet: SheetKey): void {
  const { x, y } = standingOrigin(sheet);
  sprite.setOrigin(x, y);
}

/** Which way a walker faces going from `a` to `b`: the larger move wins. */
function facingTo(a: Point, b: Point): Direction {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}

function walkKey(sheet: SheetKey, dir: Direction, pace: Pace = 'walk'): string {
  return `${sheet}-${pace}-${dir}`;
}

/** What stands on the maps, all in one image (`bun run scenery:gen`), and each zone's ground. */
const SCENERY = 'scenery';
const BARRIER: PropKey = 'fieldGate';

/** The hour and music a step has of its own, if any (data/story.ts). */
const eveningAt = (step: StepId | null): EveningDef | null =>
  step === null ? null : (EVENINGS[step] ?? null);

const SCENERY_URL = 'assets/gen/scenery.png';

function mapKey(zone: ZoneKey): string {
  return `map-${zone}`;
}

function sameTile(a: TilePoint, b: TilePoint): boolean {
  return a.x === b.x && a.y === b.y;
}

/** The objects of a Tiled object layer, or none if the map has no such layer. */
function objectsOf(map: Phaser.Tilemaps.Tilemap, layer: string): unknown[] {
  return map.getObjectLayer(layer)?.objects ?? [];
}
