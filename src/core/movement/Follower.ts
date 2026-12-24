import { EPSILON, STEP, Walker, type Direction, type TilePoint } from './Walker';

export interface FollowerOptions {
  tileX: number;
  tileY: number;
  /** Walk speed, in tiles per second; the leader's, to stay in step. */
  tilesPerSecond: number;
  /** Direction it faces before its first step. Defaults to down. */
  facing?: Direction;
  /** Called as it starts a step, with the tile it leaves: another one may follow it. */
  onStepStart?: (from: TilePoint) => void;
  /** Up to this many tiles off its trail, it walks back to it instead of jumping there. */
  walksBack?: number;
}

/**
 * Walks, tile by tile, the trail of tiles a leader leaves behind.
 * It only goes where the leader went, so it never needs its own collision.
 * Feed it with `follow()` from the leader's `onStepStart`, then `update()`
 * with the same frame length as the leader: it stays one tile behind.
 */
export class Follower extends Walker {
  private readonly trail: TilePoint[] = [];
  private readonly speed: number;
  private readonly onStepStart: ((from: TilePoint) => void) | undefined;
  private readonly walksBack: number;

  constructor(options: FollowerOptions) {
    super(options.tileX, options.tileY, options.facing);
    this.speed = options.tilesPerSecond;
    this.onStepStart = options.onStepStart;
    this.walksBack = options.walksBack ?? 1;
  }

  /** Queues a tile to walk to, after the ones already queued. */
  follow(tile: TilePoint): void {
    this.trail.push({ ...tile });
  }

  /** Turns on the spot, unless it walks. */
  turn(facing: Direction): void {
    if (this.progress === null) this.dir = facing;
  }

  update(seconds: number): void {
    let budget = seconds * this.speed;
    while (budget > EPSILON) {
      if (this.progress === null && !this.startNext()) return;
      if (this.progress === null) continue; // already there, or snapped

      const left = 1 - this.progress;
      if (budget < left - EPSILON) {
        this.progress += budget;
        return;
      }
      budget = Math.max(0, budget - left);
      this.arrive();
    }
  }

  /** Starts a step to the next trail tile. False when the trail is empty. */
  private startNext(): boolean {
    const next = this.trail.shift();
    if (next === undefined) return false;
    const dx = next.x - this.tileX;
    const dy = next.y - this.tileY;
    if (dx === 0 && dy === 0) return true; // already there

    const away = Math.abs(dx) + Math.abs(dy);
    if (away > 1 && away <= this.walksBack) {
      // Off the trail: a tile nearer first, then the same target again.
      this.trail.unshift(
        dy !== 0
          ? { x: this.tileX, y: this.tileY + Math.sign(dy) }
          : { x: this.tileX + Math.sign(dx), y: this.tileY },
        next,
      );
      return true;
    }

    const dir = (Object.keys(STEP) as Direction[]).find(
      (d) => STEP[d].x === dx && STEP[d].y === dy,
    );
    if (dir === undefined) {
      // Not next to it (spawned far, or a teleport): snap there.
      this.tileX = next.x;
      this.tileY = next.y;
      return true;
    }
    this.onStepStart?.(this.tile);
    this.dir = dir;
    this.progress = 0;
    return true;
  }
}
