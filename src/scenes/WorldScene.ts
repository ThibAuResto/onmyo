import Phaser from 'phaser';
import outdoorMapUrl from '../../data/maps/outdoor.tmj?url';
import type { ActionReader } from '../core/input/actions';
import { Follower } from '../core/movement/Follower';
import { GridMover, type Direction, type TilePoint } from '../core/movement/GridMover';
import { actionsOf } from '../input/installInput';

const TILE = 16;
const MAP_KEY = 'outdoor';
const WALK_TILES_PER_SECOND = 4;
const WALK_FPS = 8;
const DIRECTIONS: readonly Direction[] = ['up', 'down', 'left', 'right'];

/** Character sheets drawn on the map; keys are texture keys. */
const SHEETS = {
  boy: 'assets/ninja/boy.png',
  kappa: 'assets/ninja/kappa.png',
} as const;
type SheetKey = keyof typeof SHEETS;

const PLAYER_SHEET: SheetKey = 'boy';
/** Placeholder look for the bound familiar until creatures exist as data. */
const FAMILIAR_SHEET: SheetKey = 'kappa';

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

/** The outdoor map from Tiled: the player walks it tile by tile, the familiar follows, the camera too. */
export class WorldScene extends Phaser.Scene {
  private actions!: ActionReader;
  private mover!: GridMover;
  private follower!: Follower;
  private player!: Phaser.GameObjects.Sprite;
  private familiar!: Phaser.GameObjects.Sprite;

  constructor() {
    super('World');
  }

  preload(): void {
    this.load.tilemapTiledJSON(MAP_KEY, outdoorMapUrl);
    this.load.image('tileset-floor', 'assets/ninja/tileset-floor.png');
    this.load.image('tileset-nature', 'assets/ninja/tileset-nature.png');
    for (const [key, url] of Object.entries(SHEETS)) {
      this.load.spritesheet(key, url, { frameWidth: TILE, frameHeight: TILE });
    }
  }

  create(): void {
    this.actions = actionsOf(this);
    const map = this.make.tilemap({ key: MAP_KEY });

    // Tileset names in Tiled match the texture keys loaded above.
    const tilesets = map.tilesets.flatMap((t) => map.addTilesetImage(t.name) ?? []);
    const layers = map.getTileLayerNames().flatMap((name) => map.createLayer(name, tilesets) ?? []);

    const isBlocked = (x: number, y: number): boolean =>
      x < 0 ||
      y < 0 ||
      x >= map.width ||
      y >= map.height ||
      layers.some((layer) => collides(layer.getTileAt(x, y)));

    const playerTile = spawnTile(map, 'player');
    if (playerTile === null) {
      throw new Error(`Map "${MAP_KEY}" has no "player" point in its "spawns" layer`);
    }
    // Without its own spawn point, the familiar starts under the player.
    const familiarTile = spawnTile(map, 'familiar') ?? playerTile;

    this.follower = new Follower({
      tileX: familiarTile.x,
      tileY: familiarTile.y,
      tilesPerSecond: WALK_TILES_PER_SECOND,
    });
    this.mover = new GridMover({
      tileX: playerTile.x,
      tileY: playerTile.y,
      tilesPerSecond: WALK_TILES_PER_SECOND,
      isBlocked,
      // The familiar walks only where the player walked: no wall in its way.
      onStepStart: (from) => this.follower.follow(from),
    });

    for (const key of [PLAYER_SHEET, FAMILIAR_SHEET]) this.createWalkAnimations(key);
    this.familiar = this.add.sprite(0, 0, FAMILIAR_SHEET, SHEET_COLUMN.down);
    this.player = this.add.sprite(0, 0, PLAYER_SHEET, SHEET_COLUMN.down);
    this.show(this.familiar, FAMILIAR_SHEET, this.follower);
    this.show(this.player, PLAYER_SHEET, this.mover);

    const camera = this.cameras.main;
    camera.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    camera.startFollow(this.player, true);
  }

  override update(_time: number, delta: number): void {
    const seconds = delta / 1000;
    // Player first: its new step feeds the familiar's trail this same frame.
    this.mover.update(seconds, this.heldDirection());
    this.follower.update(seconds);
    this.show(this.familiar, FAMILIAR_SHEET, this.follower);
    this.show(this.player, PLAYER_SHEET, this.mover);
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
    // Exact position for the logic; pixelArt rounds it on screen.
    sprite.setPosition(x * TILE + TILE / 2, y * TILE + TILE / 2);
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

/** The tile of a named point in the map's "spawns" layer, or null if absent. */
function spawnTile(map: Phaser.Tilemaps.Tilemap, name: string): TilePoint | null {
  const point = map.findObject('spawns', (o) => o.name === name);
  if (point?.x === undefined || point.y === undefined) return null;
  return { x: Math.floor(point.x / TILE), y: Math.floor(point.y / TILE) };
}

/** Tiles get `collides: true` from their tileset in Tiled (trees, bushes…). */
function collides(tile: Phaser.Tilemaps.Tile | null): boolean {
  const properties = tile?.properties as { collides?: unknown } | undefined;
  return properties?.collides === true;
}
