import { damage, effectiveness } from './damage';
import type { GestureResult } from './GestureRun';
import type { AttackDef, CombatRules, SpeciesDef, TypeChart } from './model';

/** Everything a fight needs. `random` returns [0, 1), injected so tests are exact. */
export interface BattleSetup {
  readonly player: SpeciesDef;
  readonly wild: SpeciesDef;
  readonly attacks: Readonly<Record<string, AttackDef>>;
  readonly chart: TypeChart;
  readonly rules: CombatRules;
  readonly random: () => number;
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
 */
export type Phase = 'choose' | 'attack' | 'defend' | 'won' | 'lost';

/** What one attack did. */
export interface Hit {
  readonly attacker: Side;
  readonly target: Side;
  readonly attack: AttackDef;
  readonly damage: number;
  readonly effectiveness: number;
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
    if (this.wild.hp === 0) {
      this.current = 'won';
    } else {
      const ids = this.setup.wild.attacks;
      const id = ids[Math.floor(this.setup.random() * ids.length)];
      if (id === undefined) throw new Error(`${this.setup.wild.name} has no attack`);
      this.incoming = this.attackDef(id);
      this.current = 'defend';
    }
    return hit;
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
