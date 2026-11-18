/**
 * Decides whether a sound effect may start: not again too soon after itself
 * (a held key or a stack of events would stamp it), and not past a cap of
 * voices playing at once. Times in ms, from any clock. Pure: the caller plays.
 */
export class SfxGate {
  private voices = 0;
  private readonly lastAt = new Map<string, number>();

  constructor(private readonly maxVoices: number) {}

  /** True, and the voice counted, if `id` may start at `now`. */
  tryStart(id: string, now: number, minGapMs: number): boolean {
    const last = this.lastAt.get(id);
    if (last !== undefined && now - last < minGapMs) return false;
    if (this.voices >= this.maxVoices) return false;
    this.lastAt.set(id, now);
    this.voices++;
    return true;
  }

  /** A voice that started has finished (or was stopped). */
  ended(): void {
    this.voices = Math.max(0, this.voices - 1);
  }
}
