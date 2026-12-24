/**
 * Fireworks over the year's end party (#278). Pure: where each spark of a
 * shell is, at an age, in world px from where it burst.
 */
export interface Hanabi {
  /** How long the shell climbs, then how long its flower lasts, in ms. */
  readonly riseMs: number;
  readonly bloomMs: number;
  /** How far under its burst the shell starts, in px. */
  readonly climb: number;
  /** Sparks on each ring, from the heart out, and the widest ring's radius in px. */
  readonly rings: readonly number[];
  readonly radius: number;
  /** How far the sparks have fallen by the end, in px. */
  readonly fall: number;
}

export interface Spark {
  readonly x: number;
  readonly y: number;
  /** Which ring it belongs to: its colour. */
  readonly ring: number;
}

/** The sparks of a shell at `age` ms: one while it climbs, its flower, then none. `turn` spins the rings. */
export function sparksAt(def: Hanabi, age: number, turn: number): readonly Spark[] {
  if (age < 0 || age >= def.riseMs + def.bloomMs) return [];
  if (age < def.riseMs) {
    const left = 1 - age / def.riseMs;
    return [{ x: 0, y: def.climb * left * left, ring: 0 }];
  }
  const t = (age - def.riseMs) / def.bloomMs;
  // Thrown fast, then held by the air.
  const open = 1 - (1 - t) ** 3;
  return def.rings.flatMap((count, ring) => {
    const radius = (def.radius * (ring + 1) * open) / def.rings.length;
    return Array.from({ length: count }, (_, i) => i).flatMap((i) => {
      // They go out one after the other over the last third.
      if (t > 0.66 && ((i * 7 + ring * 3) % 10) / 10 < (t - 0.66) / 0.34) return [];
      const angle = turn + ring * 0.4 + (i / count) * 2 * Math.PI;
      return [
        { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius + def.fall * t * t, ring },
      ];
    });
  });
}
