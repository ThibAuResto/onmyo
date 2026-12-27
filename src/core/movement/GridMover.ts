import { opposite } from '../world/zone';
import { EPSILON, STEP, Walker, type Direction, type TilePoint } from './Walker';

export interface GridMoverOptions {
  tileX: number;
  tileY: number;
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
  private readonly isBlocked: GridMoverOptions['isBlocked'];
  private readonly onStepStart: GridMoverOptions['onStepStart'];
  private readonly onStepEnd: GridMoverOptions['onStepEnd'];
  /** Walking back out: the end of this step calls nothing. */
  private steppingOut = false;

  constructor(options: GridMoverOptions) {
    super(options.tileX, options.tileY, options.facing);
    this.isBlocked = options.isBlocked;
    this.onStepStart = options.onStepStart;
    this.onStepEnd = options.onStepEnd;
  }

  /**
   * `tiles` is how far this frame goes (`frameTiles`): the pace may change in
   * the middle of a step. All of it is spent, and the followers get the same.
   * `intent` is the direction held, if any.
   */
  update(tiles: number, intent: Direction | null): void {
    let budget = tiles;

    if (this.progress === null) {
      if (intent === null || !this.tryStart(intent)) return;
    }

    while (this.progress !== null) {
      this.progress += budget;
      if (this.progress < 1 - EPSILON) return;

      budget = Math.max(0, this.progress - 1);
      this.arrive();
      if (this.steppingOut) {
        this.steppingOut = false;
        return;
      }
      if (this.onStepEnd?.({ x: this.tileX, y: this.tileY }) === true) return;
      // A held direction chains steps only with distance left to spend;
      // otherwise the next frame starts fresh and may turn freely.
      if (budget <= EPSILON || intent === null || !this.tryStart(intent)) return;
    }
  }

  /**
   * Turns around and walks one tile back, whatever is held: out of a place that
   * holds the player back. Where it ends sets nothing off, or it would again.
   */
  stepOut(): void {
    if (this.progress !== null) return;
    this.steppingOut = this.tryStart(opposite(this.dir));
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
