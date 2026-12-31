/** The heads of those in rank, that turn to what moves (data/slip.ts). Pure: the scene shows them. */
export interface SlipRules {
  readonly awayMs: number;
  readonly turnMs: number;
  readonly watchMs: number;
  readonly kinder: number;
  readonly kindest: number;
  readonly slowness: number;
  readonly slowMs: number;
  readonly restMs: number;
}

export type Heads = 'away' | 'turning' | 'watching';

export class Slip {
  private phase: Heads = 'away';
  private ms = 0;
  /** What is left of the spell, then of its rest. */
  private slowLeft = 0;
  private restLeft = 0;
  private readonly awayMs: number;

  constructor(
    private readonly rules: SlipRules,
    seen = 0,
  ) {
    this.awayMs = rules.awayMs * (1 + Math.min(rules.kindest, rules.kinder * seen));
  }

  get heads(): Heads {
    return this.phase;
  }

  /** How far the heads have turned: 0 away, 1 on the player. */
  get turned(): number {
    if (this.phase === 'turning') return Math.min(1, this.ms / this.rules.turnMs);
    return this.phase === 'watching' ? 1 : 0;
  }

  get slowed(): boolean {
    return this.slowLeft > 0;
  }

  get maySlow(): boolean {
    return this.slowLeft <= 0 && this.restLeft <= 0;
  }

  slow(): void {
    if (!this.maySlow) return;
    this.slowLeft = this.rules.slowMs;
    this.restLeft = this.rules.restMs;
  }

  /** One frame. What the spell slows is their turning round, never how long they look. */
  update(delta: number): void {
    const slowed = this.slowed && this.phase !== 'watching';
    this.ms += slowed ? delta / this.rules.slowness : delta;
    if (this.slowed) this.slowLeft -= delta;
    else if (this.restLeft > 0) this.restLeft -= delta;
    const { awayMs, rules } = this;
    const length = { away: awayMs, turning: rules.turnMs, watching: rules.watchMs }[this.phase];
    if (this.ms < length) return;
    this.ms -= length;
    this.phase = this.phase === 'away' ? 'turning' : this.phase === 'turning' ? 'watching' : 'away';
  }
}
