import { EPSILON, STEP, Walker, type Direction, type TilePoint } from './Walker';

export interface FollowerOptions {
  tileX: number;
  tileY: number;
  /** Walk speed, in tiles per second; the leader's, to stay in step. */
  tilesPerSecond: number;
  /** Direction it faces before its first step. Defaults to down. */
  facing?: Direction;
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

  constructor(options: FollowerOptions) {
    super(options.tileX, options.tileY, options.facing);
    this.speed = options.tilesPerSecond;
  }

  /** Queues a tile to walk to, after the ones already queued. */
  follow(tile: TilePoint): void {
    this.trail.push({ ...tile });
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

    const dir = (Object.keys(STEP) as Direction[]).find(
      (d) => STEP[d].x === dx && STEP[d].y === dy,
    );
    if (dir === undefined) {
      // Not next to it (spawned far, or a teleport): snap there.
      this.tileX = next.x;
      this.tileY = next.y;
      return true;
    }
    this.dir = dir;
    this.progress = 0;
    return true;
  }
}
