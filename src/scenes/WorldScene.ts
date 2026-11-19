import Phaser from 'phaser';
import { isSheetKey, SHEETS, type SheetKey } from '../../data/characters';
import { FAMILIAR, isSpeciesId, SPECIES } from '../../data/combat/creatures';
import { isDialogueId } from '../../data/dialogues';
import {
  DAY_KEYFRAMES,
  LANTERN_DEFAULTS,
  WINDOW_GLOW,
  WINDOW_HALO_ALPHAS,
} from '../../data/lighting';
import { isZoneKey, START, tilesetUrl, ZONES, type ZoneKey } from '../../data/maps/zones';
import type { ActionReader } from '../core/input/actions';
import { lightAt, type DayClock } from '../core/lighting/dayCycle';
import { haloAround, parseGlows } from '../core/lighting/glows';
import { parseLanterns, type Lantern } from '../core/lighting/lanterns';
import { Follower } from '../core/movement/Follower';
import { GridMover, type Direction, type TilePoint } from '../core/movement/GridMover';
import {
  arrival,
  doorAt,
  npcAt,
  parseWilds,
  wildAt,
  type WildSpot,
  opposite,
  parseDoors,
  parseNpcs,
  parseSpawns,
  tileInFront,
  type Door,
  type Npc,
} from '../core/world/zone';
import { actionsOf } from '../input/installInput';
import { dayClockOf } from '../lighting/installDayClock';
import { BATTLE_SCENE, type BattleEnd, type BattleStart } from './BattleScene';
import { autoSaveOf } from '../save/installSave';
import { DIALOGUE_SCENE, type DialogueStart } from './DialogueScene';
import { WORLD_SCENE } from './keys';
import { SAVE_MENU_SCENE } from './SaveMenuScene';
import { fitWorldCamera, onScreenResize } from './screen';
import { emitZoneChange } from './gameEvents';

const TILE = 16;
const WALK_TILES_PER_SECOND = 4;
/** Length of each half of a door transition (fade out, then fade in), in ms. */
const FADE_MS = 250;
/** White flash on the map when a fight starts, before its fade to black, in ms. */
const FIGHT_FLASH_MS = 200;
const WALK_FPS = 8;
/**
 * Lantern height over the ground, as a share of its radius. Our art has no
 * normal maps (flat ground): a higher light spreads a wider, softer pool.
 */
const LANTERN_HEIGHT = 0.5;
/** Lit windows draw over the tile layers (depth 0), under every walker (depth = y). */
const GLOW_DEPTH = 1;
const DIRECTIONS: readonly Direction[] = ['up', 'down', 'left', 'right'];

const PLAYER_SHEET: SheetKey = 'boy';
const FAMILIAR_SHEET: SheetKey = SPECIES[FAMILIAR].sheet;

/** Ninja Adventure character sheets: one column per direction, walk cycle down rows 0–3. */
const SHEET_COLUMNS = 4;
const WALK_FRAMES = 4;
const SHEET_COLUMN: Record<Direction, number> = { down: 0, up: 1, left: 2, right: 3 };

/** Anything that walks the grid: where it stands, where it looks, whether it walks. */
interface Walker {
  readonly position: TilePoint;
  readonly facing: Direction;
  readonly moving: boolean;
}

/** Which zone the scene shows, and where the player appears in it. */
interface ZoneEntry {
  zone: ZoneKey;
  spawn: string;
  /** True when arriving through a door, false on a fresh start. */
  viaDoor: boolean;
}

/**
 * One zone from Tiled (outdoor, a house…): the player walks it tile by tile,
 * the familiar follows, the camera too. A door restarts the scene on another zone.
 */
export class WorldScene extends Phaser.Scene {
  private actions!: ActionReader;
  private mover!: GridMover;
  private follower!: Follower;
  private player!: Phaser.GameObjects.Sprite;
  private familiar!: Phaser.GameObjects.Sprite;
  private entry!: ZoneEntry;
  /** True from the moment a door is taken until the scene restarts: input is ignored. */
  private leaving = false;
  /** True while a dialogue box is open: the player stands still. */
  private talking = false;
  /** True from the moment a fight starts until the world is back: the player stands still. */
  private fighting = false;
  /** True while the save menu is open: the player stands still. */
  private inMenu = false;
  private npcs: Npc[] = [];
  private npcSprites = new Map<Npc, Phaser.GameObjects.Sprite>();
  /** Wild creatures still standing in this zone; a beaten one leaves the map. */
  private wilds: WildSpot[] = [];
  private wildSprites = new Map<WildSpot, Phaser.GameObjects.Sprite>();
  /** Outdoors only: the clock that tints the zone, and each lantern with its light. */
  private clock: DayClock | null = null;
  private lanterns: { lantern: Lantern; light: Phaser.GameObjects.Light }[] = [];
  /** Lit window panes: not lit by the scene, they shine by themselves at night. */
  private glows: Phaser.GameObjects.Graphics | null = null;

  constructor() {
    super(WORLD_SCENE);
  }

  /** Phaser passes `{}` on the first start (the saved place), the next zone on a restart. */
  init(data: Partial<ZoneEntry>): void {
    const saved = autoSaveOf(this).place;
    const { zone = saved.zone, spawn = saved.spawn, viaDoor = false } = data;
    this.entry = { zone, spawn, viaDoor };
    this.leaving = false;
    this.talking = false;
    this.inMenu = false;
    this.fighting = false;
    this.npcSprites = new Map();
    this.wilds = [];
    this.wildSprites = new Map();
    this.clock = null;
    this.lanterns = [];
    this.glows = null;
  }

  preload(): void {
    const { zone } = this.entry;
    // On a restart, keep what is already loaded; load only what the new zone adds.
    if (!this.cache.tilemap.exists(mapKey(zone))) {
      this.load.tilemapTiledJSON(mapKey(zone), ZONES[zone].map);
    }
    for (const name of ZONES[zone].tilesets) {
      if (!this.textures.exists(name)) this.load.image(name, tilesetUrl(name));
    }
    for (const [key, url] of Object.entries(SHEETS)) {
      if (!this.textures.exists(key)) {
        this.load.spritesheet(key, url, { frameWidth: TILE, frameHeight: TILE });
      }
    }
  }

  create(): void {
    this.actions = actionsOf(this);
    const { zone, spawn: spawnName, viaDoor } = this.entry;
    const map = this.make.tilemap({ key: mapKey(zone) });

    // Tileset names in Tiled match the texture keys loaded above.
    const tilesets = map.tilesets.flatMap((t) => map.addTilesetImage(t.name) ?? []);
    const layers = map.getTileLayerNames().flatMap((name) => map.createLayer(name, tilesets) ?? []);

    this.npcs = parseNpcs(objectsOf(map, 'npcs'), TILE);
    for (const npc of this.npcs) {
      if (!isSheetKey(npc.sheet)) throw new Error(`NPC "${npc.name}" has unknown sheet`);
      if (!isDialogueId(npc.dialogue)) throw new Error(`NPC "${npc.name}" has unknown dialogue`);
    }
    this.wilds = parseWilds(objectsOf(map, 'wilds'), TILE);
    for (const wild of this.wilds) {
      if (!isSpeciesId(wild.species)) throw new Error(`Wild "${wild.name}" has unknown species`);
    }

    // An NPC or a wild creature stands on its tile: nobody walks through.
    const isBlocked = (x: number, y: number): boolean =>
      x < 0 ||
      y < 0 ||
      x >= map.width ||
      y >= map.height ||
      layers.some((layer) => collides(layer.getTileAt(x, y))) ||
      npcAt(this.npcs, { x, y }) !== null ||
      wildAt(this.wilds, { x, y }) !== null;

    const doors = parseDoors(objectsOf(map, 'doors'), TILE);
    const spawns = parseSpawns(objectsOf(map, 'spawns'), TILE);
    const spawn = spawns.get(spawnName);
    // Doors and saves only name spawns the map has: the tests and the save parser check it.
    if (spawn === undefined) {
      throw new Error(`Zone "${zone}" has no "${spawnName}" point in its "spawns" layer`);
    }
    // Through a door, or reloaded at one, the familiar comes in right behind;
    // on a new game it has its own spawn point, or starts under the player.
    const placed =
      viaDoor || spawnName !== START.spawn
        ? arrival(spawn, isBlocked)
        : { player: spawn.tile, familiar: spawns.get('familiar')?.tile ?? spawn.tile };

    this.follower = new Follower({
      tileX: placed.familiar.x,
      tileY: placed.familiar.y,
      tilesPerSecond: WALK_TILES_PER_SECOND,
      facing: spawn.facing,
    });
    this.mover = new GridMover({
      tileX: placed.player.x,
      tileY: placed.player.y,
      tilesPerSecond: WALK_TILES_PER_SECOND,
      facing: spawn.facing,
      isBlocked,
      // The familiar walks only where the player walked: no wall in its way.
      onStepStart: (from) => this.follower.follow(from),
      onStepEnd: (tile) => {
        const door = doorAt(doors, tile);
        if (door !== null) this.leaveThrough(door);
        return door !== null;
      },
    });

    for (const key of [PLAYER_SHEET, FAMILIAR_SHEET]) this.createWalkAnimations(key);
    for (const npc of this.npcs) {
      const { x, y } = npc.tile;
      const sprite = this.add.sprite(x * TILE + TILE / 2, y * TILE + TILE / 2, npc.sheet);
      sprite.setFrame(SHEET_COLUMN[npc.facing]).setDepth(sprite.y);
      this.npcSprites.set(npc, sprite);
    }
    for (const wild of this.wilds) {
      if (!isSpeciesId(wild.species)) continue;
      const { x, y } = wild.tile;
      const sheet = SPECIES[wild.species].sheet;
      const sprite = this.add.sprite(x * TILE + TILE / 2, y * TILE + TILE / 2, sheet);
      sprite.setFrame(SHEET_COLUMN[wild.facing]).setDepth(sprite.y);
      this.wildSprites.set(wild, sprite);
    }
    this.familiar = this.add.sprite(0, 0, FAMILIAR_SHEET, SHEET_COLUMN.down);
    this.player = this.add.sprite(0, 0, PLAYER_SHEET, SHEET_COLUMN.down);
    this.show(this.familiar, FAMILIAR_SHEET, this.follower);
    this.show(this.player, PLAYER_SHEET, this.mover);

    const lit = [
      ...layers,
      ...this.npcSprites.values(),
      ...this.wildSprites.values(),
      this.familiar,
      this.player,
    ];
    this.setUpLighting(map, lit);

    const camera = this.cameras.main;
    onScreenResize(this, (layout) => fitWorldCamera(camera, layout));
    camera.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    // The player stands on whole world pixels: the camera scrolls by whole ones too.
    camera.startFollow(this.player, true);

    if (viaDoor) {
      camera.fadeIn(FADE_MS);
      emitZoneChange(this.game, { zone, spawn: spawnName });
    }
  }

  override update(_time: number, delta: number): void {
    const seconds = delta / 1000;
    // Player first: its new step feeds the familiar's trail this same frame.
    this.mover.update(seconds, this.free() ? this.heldDirection() : null);
    this.follower.update(seconds);
    // Asked again before each: a step onto a door, or the confirm, may have opened
    // something this frame, and only one window opens at a time.
    if (this.free() && !this.mover.moving && this.actions.justPressed('confirm')) this.interact();
    if (this.free() && !this.mover.moving && this.actions.justPressed('menu')) this.openSaveMenu();
    this.show(this.familiar, FAMILIAR_SHEET, this.follower);
    this.show(this.player, PLAYER_SHEET, this.mover);
    this.applyDaylight();
  }

  /**
   * Outdoors, the day cycle tints the zone and its lanterns light up at night.
   * Indoors, no lights at all: the art shows as drawn, at no GPU cost.
   */
  private setUpLighting(
    map: Phaser.Tilemaps.Tilemap,
    lit: readonly { setLighting(enable: boolean): unknown }[],
  ): void {
    if (!ZONES[this.entry.zone].outdoors) {
      // The manager outlives a scene restart: a door from outdoors leaves it on.
      this.lights.disable();
      return;
    }
    this.lights.enable();
    for (const object of lit) object.setLighting(true);
    this.clock = dayClockOf(this);
    this.lanterns = parseLanterns(objectsOf(map, 'lights'), LANTERN_DEFAULTS).map((lantern) => ({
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
    // No setLighting: the panes keep their own colour whatever the ambient.
    this.glows = this.add.graphics().setDepth(GLOW_DEPTH);
    const panes = parseGlows(objectsOf(map, 'windows'));
    for (const { x, y, ring } of haloAround(panes, WINDOW_HALO_ALPHAS.length)) {
      this.glows.fillStyle(WINDOW_GLOW, WINDOW_HALO_ALPHAS[ring - 1]).fillRect(x, y, 1, 1);
    }
    this.glows.fillStyle(WINDOW_GLOW);
    for (const { x, y, width, height } of panes) this.glows.fillRect(x, y, width, height);
    this.applyDaylight();
  }

  /** Ambient colour and lantern brightness for the clock's hour. */
  private applyDaylight(): void {
    if (this.clock === null) return;
    const { ambient, lanterns } = lightAt(this.clock.hour, DAY_KEYFRAMES);
    this.lights.setAmbientColor(ambient);
    for (const { lantern, light } of this.lanterns) {
      light.intensity = lantern.intensity * lanterns;
    }
    this.glows?.setAlpha(lanterns);
  }

  /** True when nothing (a door, a dialogue, a fight, the menu) holds the player. */
  private free(): boolean {
    return !this.leaving && !this.talking && !this.fighting && !this.inMenu;
  }

  /** Talks to, or else fights, whoever stands right in front of the player. */
  private interact(): void {
    const { tile, facing } = this.mover;
    const front = tileInFront(tile, facing);
    const npc = npcAt(this.npcs, front);
    if (npc !== null) {
      this.talkTo(npc, facing);
      return;
    }
    const wild = wildAt(this.wilds, front);
    if (wild !== null) this.fight(wild, facing);
  }

  /** Opens the NPC's dialogue; they turn to face the player. */
  private talkTo(npc: Npc, facing: Direction): void {
    if (!isDialogueId(npc.dialogue)) return;

    this.npcSprites.get(npc)?.setFrame(SHEET_COLUMN[opposite(facing)]);
    this.talking = true;
    this.scene
      .get(DIALOGUE_SCENE)
      .events.once(Phaser.Scenes.Events.SHUTDOWN, () => (this.talking = false));
    const start: DialogueStart = { id: npc.dialogue };
    this.scene.launch(DIALOGUE_SCENE, start);
  }

  /** Opens the save menu over the world; the player waits until it closes. */
  private openSaveMenu(): void {
    this.inMenu = true;
    this.scene
      .get(SAVE_MENU_SCENE)
      .events.once(Phaser.Scenes.Events.SHUTDOWN, () => (this.inMenu = false));
    this.scene.launch(SAVE_MENU_SCENE);
  }

  /**
   * Starts a fight with the wild creature: a white flash, a fade to black,
   * then the fight over the paused world. On resume, the map fades back in;
   * a beaten or captured creature has left it, after a loss it stays.
   */
  private fight(wild: WildSpot, facing: Direction): void {
    if (!isSpeciesId(wild.species)) return;
    const species = wild.species;
    this.wildSprites.get(wild)?.setFrame(SHEET_COLUMN[opposite(facing)]);
    this.fighting = true;
    const camera = this.cameras.main;

    this.events.once(Phaser.Scenes.Events.RESUME, (_sys: unknown, end?: BattleEnd) => {
      this.fighting = false;
      camera.fadeIn(FADE_MS);
      if (end === undefined || end.outcome === 'lost') return;
      this.wilds = this.wilds.filter((w) => w !== wild);
      this.wildSprites.get(wild)?.destroy();
      this.wildSprites.delete(wild);
    });
    camera.once(Phaser.Cameras.Scene2D.Events.FLASH_COMPLETE, () => {
      camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        const start: BattleStart = { wild: species };
        this.scene.launch(BATTLE_SCENE, start);
        this.scene.pause();
      });
      camera.fade(FADE_MS, 0, 0, 0, true);
    });
    camera.flash(FIGHT_FLASH_MS, 255, 255, 255, true);
  }

  /** Fades out, then restarts the scene on the zone the door leads to. */
  private leaveThrough(door: Door): void {
    const { to, spawn } = door;
    if (!isZoneKey(to)) throw new Error(`Door leads to unknown zone "${to}"`);
    this.leaving = true;
    const camera = this.cameras.main;
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      const next: ZoneEntry = { zone: to, spawn, viaDoor: true };
      this.scene.restart(next);
    });
    // Forced: fadeIn and fadeOut share one effect, and an unforced fade-out is
    // ignored while the fade-in still runs, which would leave the player stuck.
    camera.fade(FADE_MS, 0, 0, 0, true);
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
    // Exact position for the logic, whole world pixels on screen: at zoom ×12,
    // device-pixel rounding alone would slide sprites by twelfths of an art pixel.
    sprite.setPosition(Math.round(x * TILE + TILE / 2), Math.round(y * TILE + TILE / 2));
    // Lower on screen draws in front; tile layers stay at depth 0, below.
    sprite.setDepth(sprite.y);

    if (walker.moving) {
      sprite.anims.play(walkKey(sheet, walker.facing), true);
    } else {
      sprite.anims.stop();
      sprite.setFrame(SHEET_COLUMN[walker.facing]);
    }
  }

  private createWalkAnimations(sheet: SheetKey): void {
    for (const dir of DIRECTIONS) {
      const key = walkKey(sheet, dir);
      if (this.anims.exists(key)) continue;
      const frames = Array.from(
        { length: WALK_FRAMES },
        (_, row) => SHEET_COLUMN[dir] + row * SHEET_COLUMNS,
      );
      this.anims.create({
        key,
        frames: this.anims.generateFrameNumbers(sheet, { frames }),
        frameRate: WALK_FPS,
        repeat: -1,
      });
    }
  }
}

function walkKey(sheet: SheetKey, dir: Direction): string {
  return `${sheet}-walk-${dir}`;
}

function mapKey(zone: ZoneKey): string {
  return `map-${zone}`;
}

/** The objects of a Tiled object layer, or none if the map has no such layer. */
function objectsOf(map: Phaser.Tilemaps.Tilemap, layer: string): unknown[] {
  return map.getObjectLayer(layer)?.objects ?? [];
}

/** Tiles get `collides: true` from their tileset in Tiled (trees, bushes…). */
function collides(tile: Phaser.Tilemaps.Tile | null): boolean {
  const properties = tile?.properties as { collides?: unknown } | undefined;
  return properties?.collides === true;
}
