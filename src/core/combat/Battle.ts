import { bindHolds, bondOf, tameGain } from './capture';
import { damage, effectiveness, matchupOf, type Matchup } from './damage';
import type { GestureResult } from './GestureRun';
import type {
  AttackDef,
  Bond,
  CaptureMethod,
  CaptureRules,
  CombatRules,
  SpeciesDef,
  TypeChart,
} from './model';

/** Everything a fight needs. `random` returns [0, 1), injected so tests are exact. */
export interface BattleSetup {
  readonly player: SpeciesDef;
  readonly wild: SpeciesDef;
  /** The wild species' id, kept by the bond if it is captured. */
  readonly wildId: string;
  readonly attacks: Readonly<Record<string, AttackDef>>;
  readonly chart: TypeChart;
  readonly rules: CombatRules;
  readonly capture: CaptureRules;
  readonly random: () => number;
}

/**
 * What one capture spell did. Whether it captured is the battle's state:
 * `phase === 'captured'`, with its `bond`.
 */
export interface Cast {
  readonly method: CaptureMethod;
  /** Taming always reaches the creature; a binding may not hold. */
  readonly held: boolean;
  /** The wild creature's trust after the cast. */
  readonly trust: number;
}

export interface Fighter {
  readonly species: SpeciesDef;
  readonly maxHp: number;
  hp: number;
}

export type Side = 'player' | 'wild';

/**
 * `choose` an attack → `attack` (the player's gesture) → `defend` (the parry)
 * → back to `choose`, until one side is down: `won` or `lost`.
 * From `choose`, a capture spell skips the gesture: straight to `defend`,
 * or to `captured` if it worked.
 */
export type Phase = 'choose' | 'attack' | 'defend' | 'won' | 'lost' | 'captured';

/** What one attack did. */
export interface Hit {
  readonly attacker: Side;
  readonly target: Side;
  readonly attack: AttackDef;
  readonly damage: number;
  readonly effectiveness: number;
  /** Where `effectiveness` comes from: the type chart's verdict. */
  readonly matchup: Matchup;
  readonly amplified: boolean;
  readonly parried: boolean;
}

/** The familiar against one wild creature, turn by turn. Pure: the scene times the gestures. */
export class Battle {
  readonly player: Fighter;
  readonly wild: Fighter;
  private current: Phase = 'choose';
  private chosen: AttackDef | null = null;
  private incoming: AttackDef | null = null;
  private trusted = 0;
  private captured: Bond | null = null;

  constructor(private readonly setup: BattleSetup) {
    this.player = fighter(setup.player);
    this.wild = fighter(setup.wild);
  }

  get phase(): Phase {
    return this.current;
  }

  /** The player's attacks, in menu order. */
  get playerAttacks(): AttackDef[] {
    return this.setup.player.attacks.map((id) => this.attackDef(id));
  }

  /** The attack the player picked, during `attack`. */
  get playerAttack(): AttackDef {
    if (this.chosen === null) throw new Error('No attack chosen');
    return this.chosen;
  }

  /** The attack the wild creature throws, during `defend`. */
  get wildAttack(): AttackDef {
    if (this.incoming === null) throw new Error('No wild attack coming');
    return this.incoming;
  }

  /** Picks the player's attack by menu index; its gesture comes next. */
  choose(index: number): AttackDef {
    this.expect('choose');
    const id = this.setup.player.attacks[index];
    if (id === undefined) throw new Error(`No attack #${index}`);
    this.chosen = this.attackDef(id);
    this.current = 'attack';
    return this.chosen;
  }

  /** The player's gesture is over: the attack lands, then the wild creature strikes back. */
  resolveAttack(gesture: GestureResult): Hit {
    this.expect('attack');
    const hit = this.strike('player', this.playerAttack, gesture === 'success', false);
    this.chosen = null;
    if (this.wild.hp === 0) this.current = 'won';
    else this.strikeBack();
    return hit;
  }

  /** The wild creature's trust so far, from 0 to the taming goal. */
  get trust(): number {
    return this.trusted;
  }

  /** The taming goal: trust captures the creature once it gets there. */
  get trustGoal(): number {
    return this.setup.capture.tame.goal;
  }

  /** The captured creature, once `captured`. */
  get bond(): Bond | null {
    return this.captured;
  }

  /**
   * The player spends the turn on a capture spell (GAME_DESIGN.md §6). Taming
   * adds trust, more on a healthy creature, and captures at the goal. Binding
   * captures at once, but only a weakened creature. Otherwise the wild one strikes back.
   */
  cast(method: CaptureMethod): Cast {
    this.expect('choose');
    const { capture } = this.setup;
    const { hp, maxHp } = this.wild;
    let held: boolean;
    if (method === 'tame') {
      held = true;
      this.trusted = Math.min(this.trustGoal, this.trusted + tameGain(hp, maxHp, capture));
    } else {
      held = bindHolds(hp, maxHp, capture);
    }
    const done = method === 'tame' ? this.trusted >= this.trustGoal : held;
    if (done) {
      this.captured = bondOf(this.setup.wildId, method, capture);
      this.current = 'captured';
    } else {
      this.strikeBack();
    }
    return { method, held, trust: this.trusted };
  }

  /** The wild creature picks its attack; the player's parry comes next. */
  private strikeBack(): void {
    const ids = this.setup.wild.attacks;
    const id = ids[Math.floor(this.setup.random() * ids.length)];
    if (id === undefined) throw new Error(`${this.setup.wild.name} has no attack`);
    this.incoming = this.attackDef(id);
    this.current = 'defend';
  }

  /** The player's parry is over: the wild attack lands. */
  resolveDefense(parry: GestureResult): Hit {
    this.expect('defend');
    const hit = this.strike('wild', this.wildAttack, false, parry === 'success');
    this.incoming = null;
    this.current = this.player.hp === 0 ? 'lost' : 'choose';
    return hit;
  }

  private strike(attacker: Side, attack: AttackDef, amplified: boolean, parried: boolean): Hit {
    const from = attacker === 'player' ? this.player : this.wild;
    const to = attacker === 'player' ? this.wild : this.player;
    const { chart, rules, random } = this.setup;
    const factor = effectiveness(attack.type, to.species.type, chart, rules);
    const dealt = damage(
      {
        power: attack.power,
        attack: from.species.attack,
        defense: to.species.defense,
        effectiveness: factor,
        amplified,
        parried,
        roll: random(),
      },
      rules,
    );
    to.hp = Math.max(0, to.hp - dealt);
    return {
      attacker,
      target: attacker === 'player' ? 'wild' : 'player',
      attack,
      damage: dealt,
      effectiveness: factor,
      matchup: matchupOf(attack.type, to.species.type, chart),
      amplified,
      parried,
    };
  }

  private attackDef(id: string): AttackDef {
    const def = this.setup.attacks[id];
    if (def === undefined) throw new Error(`Unknown attack "${id}"`);
    return def;
  }

  private expect(phase: Phase): void {
    if (this.current !== phase) throw new Error(`Battle is in "${this.current}", not "${phase}"`);
  }
}

function fighter(species: SpeciesDef): Fighter {
  return { species, maxHp: species.hp, hp: species.hp };
}
