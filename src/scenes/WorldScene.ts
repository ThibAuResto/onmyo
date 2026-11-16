import Phaser from 'phaser';
import outdoorMapUrl from '../../data/maps/outdoor.tmj?url';
import type { ActionReader } from '../core/input/actions';
import { GridMover, type Direction } from '../core/movement/GridMover';
import { actionsOf } from '../input/installInput';

const TILE = 16;
const MAP_KEY = 'outdoor';
const PLAYER_TEXTURE = 'boy';
const WALK_TILES_PER_SECOND = 4;
const WALK_FPS = 8;
const DIRECTIONS: readonly Direction[] = ['up', 'down', 'left', 'right'];

/** Ninja Adventure character sheets: one column per direction, walk cycle down rows 0–3. */
const SHEET_COLUMNS = 4;
const WALK_FRAMES = 4;
const SHEET_COLUMN: Record<Direction, number> = { down: 0, up: 1, left: 2, right: 3 };

/** The outdoor map from Tiled: the player walks it tile by tile, the camera follows. */
export class WorldScene extends Phaser.Scene {
  private actions!: ActionReader;
  private mover!: GridMover;
  private player!: Phaser.GameObjects.Sprite;

  constructor() {
    super('World');
  }

  preload(): void {
    this.load.tilemapTiledJSON(MAP_KEY, outdoorMapUrl);
    this.load.image('tileset-floor', 'assets/ninja/tileset-floor.png');
    this.load.image('tileset-nature', 'assets/ninja/tileset-nature.png');
    this.load.spritesheet(PLAYER_TEXTURE, 'assets/ninja/boy.png', {
      frameWidth: TILE,
      frameHeight: TILE,
    });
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

    const spawn = map.findObject('spawns', (o) => o.name === 'player');
    if (spawn?.x === undefined || spawn.y === undefined) {
      throw new Error(`Map "${MAP_KEY}" has no "player" point in its "spawns" layer`);
    }
    this.mover = new GridMover({
      tileX: Math.floor(spawn.x / TILE),
      tileY: Math.floor(spawn.y / TILE),
      tilesPerSecond: WALK_TILES_PER_SECOND,
      isBlocked,
    });

    this.createWalkAnimations();
    this.player = this.add.sprite(0, 0, PLAYER_TEXTURE, SHEET_COLUMN.down);
    this.placePlayer();

    const camera = this.cameras.main;
    camera.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    camera.startFollow(this.player, true);
  }

  override update(_time: number, delta: number): void {
    this.mover.update(delta / 1000, this.heldDirection());
    this.placePlayer();

    const facing = this.mover.facing;
    if (this.mover.moving) {
      this.player.anims.play(walkKey(facing), true);
    } else {
      this.player.anims.stop();
      this.player.setFrame(SHEET_COLUMN[facing]);
    }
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

  private placePlayer(): void {
    const { x, y } = this.mover.position;
    // Exact position for the logic; pixelArt rounds it on screen.
    this.player.setPosition(x * TILE + TILE / 2, y * TILE + TILE / 2);
  }

  private createWalkAnimations(): void {
    for (const dir of DIRECTIONS) {
      const key = walkKey(dir);
      if (this.anims.exists(key)) continue;
      const frames = Array.from(
        { length: WALK_FRAMES },
        (_, row) => SHEET_COLUMN[dir] + row * SHEET_COLUMNS,
      );
      this.anims.create({
        key,
        frames: this.anims.generateFrameNumbers(PLAYER_TEXTURE, { frames }),
        frameRate: WALK_FPS,
        repeat: -1,
      });
    }
  }
}

function walkKey(dir: Direction): string {
  return `${PLAYER_TEXTURE}-walk-${dir}`;
}

/** Tiles get `collides: true` from their tileset in Tiled (trees, bushes…). */
function collides(tile: Phaser.Tilemaps.Tile | null): boolean {
  const properties = tile?.properties as { collides?: unknown } | undefined;
  return properties?.collides === true;
}
