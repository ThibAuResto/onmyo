export type Direction = 'up' | 'down' | 'left' | 'right';

export interface TilePoint {
  x: number;
  y: number;
}

/** How far two tiles are from each other, by the grid. */
export const tilesApart = (a: Readonly<TilePoint>, b: Readonly<TilePoint>): number =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export const STEP: Record<Direction, TilePoint> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

/** Absorbs float drift when a step lands right on a tile boundary. */
export const EPSILON = 1e-9;

/** The most one frame may walk, in tiles: under one, so that no tile is skipped unseen. */
const LONGEST_FRAME = 0.9;

/** The tiles walked in a frame of `deltaMs`, at `speed` tiles per second: a very late one never jumps. */
export const frameTiles = (deltaMs: number, speed: number): number =>
  Math.min((deltaMs / 1000) * speed, LONGEST_FRAME);

/**
 * Step state shared by everything that walks tile by tile: the tile it stands
 * on, where it faces, and how far into a step it is. Subclasses decide when
 * a step starts and how a frame's budget is spent.
 */
export abstract class Walker {
  protected tileX: number;
  protected tileY: number;
  protected dir: Direction;
  /** Fraction of the current step done, 0..1. Null when idle. */
  protected progress: number | null = null;

  protected constructor(tileX: number, tileY: number, facing: Direction = 'down') {
    this.tileX = tileX;
    this.tileY = tileY;
    this.dir = facing;
  }

  get facing(): Direction {
    return this.dir;
  }

  get moving(): boolean {
    return this.progress !== null;
  }

  /** Turns on the spot, unless it walks. */
  turn(facing: Direction): void {
    if (this.progress === null) this.dir = facing;
  }

  /** Puts it on another tile, looking the same way, unless it walks. */
  place({ x, y }: TilePoint): void {
    if (this.progress !== null) return;
    this.tileX = x;
    this.tileY = y;
  }

  /** The tile it stands on; changes only when a step ends. */
  get tile(): TilePoint {
    return { x: this.tileX, y: this.tileY };
  }

  /** Exact position, in tiles. */
  get position(): TilePoint {
    const p = this.progress ?? 0;
    const step = STEP[this.dir];
    return { x: this.tileX + step.x * p, y: this.tileY + step.y * p };
  }

  /** Ends the current step on the next tile. */
  protected arrive(): void {
    const step = STEP[this.dir];
    this.tileX += step.x;
    this.tileY += step.y;
    this.progress = null;
  }
}
