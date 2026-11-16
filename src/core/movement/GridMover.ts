export type Direction = 'up' | 'down' | 'left' | 'right';

export interface TilePoint {
  x: number;
  y: number;
}

export interface GridMoverOptions {
  tileX: number;
  tileY: number;
  /** Walk speed, in tiles per second. */
  tilesPerSecond: number;
  /** True when the tile cannot be entered (walls, out of the map). */
  isBlocked: (tileX: number, tileY: number) => boolean;
  /** Direction it faces before its first step. Defaults to down. */
  facing?: Direction;
  /** Called with the tile being left each time a step starts. */
  onStepStart?: (from: TilePoint) => void;
  /** Called with the tile reached each time a step ends; true halts it there (doors). */
  onStepEnd?: (tile: TilePoint) => boolean;
}

export const STEP: Record<Direction, TilePoint> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

/** Absorbs float drift when a step lands right on a tile boundary. */
export const EPSILON = 1e-9;

/**
 * Tile-by-tile movement, framerate independent.
 * Once a step starts it always ends on the next tile; turning only happens
 * between tiles. Positions are in tiles; the scene converts them to pixels.
 */
export class GridMover {
  private tileX: number;
  private tileY: number;
  private dir: Direction;
  /** Fraction of the current step done, 0..1. Null when idle. */
  private progress: number | null = null;
  private readonly speed: number;
  private readonly isBlocked: GridMoverOptions['isBlocked'];
  private readonly onStepStart: GridMoverOptions['onStepStart'];
  private readonly onStepEnd: GridMoverOptions['onStepEnd'];

  constructor(options: GridMoverOptions) {
    this.tileX = options.tileX;
    this.tileY = options.tileY;
    this.dir = options.facing ?? 'down';
    this.speed = options.tilesPerSecond;
    this.isBlocked = options.isBlocked;
    this.onStepStart = options.onStepStart;
    this.onStepEnd = options.onStepEnd;
  }

  get facing(): Direction {
    return this.dir;
  }

  get moving(): boolean {
    return this.progress !== null;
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

  /** `seconds` is the frame length; `intent` the direction held, if any. */
  update(seconds: number, intent: Direction | null): void {
    let budget = seconds * this.speed;

    if (this.progress === null) {
      if (intent === null || !this.tryStart(intent)) return;
    }

    while (this.progress !== null) {
      this.progress += budget;
      if (this.progress < 1 - EPSILON) return;

      budget = Math.max(0, this.progress - 1);
      this.arrive();
      if (this.onStepEnd?.({ x: this.tileX, y: this.tileY }) === true) return;
      // A held direction chains steps only with distance left to spend;
      // otherwise the next frame starts fresh and may turn freely.
      if (budget <= EPSILON || intent === null || !this.tryStart(intent)) return;
    }
  }

  /** Faces `dir` and starts a step if the next tile is free. */
  private tryStart(dir: Direction): boolean {
    this.dir = dir;
    const step = STEP[dir];
    if (this.isBlocked(this.tileX + step.x, this.tileY + step.y)) return false;
    this.progress = 0;
    this.onStepStart?.({ x: this.tileX, y: this.tileY });
    return true;
  }

  private arrive(): void {
    const step = STEP[this.dir];
    this.tileX += step.x;
    this.tileY += step.y;
    this.progress = null;
  }
}
