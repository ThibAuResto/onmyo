import { EPSILON, STEP, Walker, type Direction, type TilePoint } from './Walker';

export { EPSILON, STEP, type Direction, type TilePoint };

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

/**
 * Tile-by-tile movement, framerate independent.
 * Once a step starts it always ends on the next tile; turning only happens
 * between tiles. Positions are in tiles; the scene converts them to pixels.
 */
export class GridMover extends Walker {
  private readonly speed: number;
  private readonly isBlocked: GridMoverOptions['isBlocked'];
  private readonly onStepStart: GridMoverOptions['onStepStart'];
  private readonly onStepEnd: GridMoverOptions['onStepEnd'];

  constructor(options: GridMoverOptions) {
    super(options.tileX, options.tileY, options.facing);
    this.speed = options.tilesPerSecond;
    this.isBlocked = options.isBlocked;
    this.onStepStart = options.onStepStart;
    this.onStepEnd = options.onStepEnd;
  }

  /**
   * `seconds` is the frame length; `intent` the direction held, if any.
   * The whole frame is spent, however long. In the game a frame stays short:
   * Phaser's smoothed delta (`smoothStep`, on by default) holds a browser frame
   * to 1000 / `minFps` (5 by default) = 200 ms, and `FrameLimiter` adds at most
   * one interval (33 ms at 30 fps): about 0.9 tile at 4 tiles/s, never a jump.
   * No cap here: the follower must see the same time as the player.
   */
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
}
