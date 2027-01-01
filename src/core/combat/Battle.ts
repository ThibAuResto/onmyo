import { bindHolds, bondOf, mayCapture, tameGain } from './capture';
import { damage, effectiveness, matchupOf, type Matchup } from './damage';
import type { GestureResult } from './GestureRun';
import type {
  AskRules,
  AttackDef,
  Bond,
  CaptureMethod,
  CaptureRules,
  CombatRules,
  Guard,
  Rank,
  SpeciesDef,
  StoryRules,
  TypeChart,
} from './model';

/**
 * Who stands across from the player's team: a wild creature, to capture (it flees at 0 HP),
 * a duel against a team (the rival's), fought one after the other and never captured,
 * or a story encounter (docs/story.md): never captured, it never drops under 1 HP,
 * and only a spell ends it, soothed or repelled. It stays out of the rank rule (§3.2).
 */
type Opponent =
  | {
      readonly kind: 'wild';
      readonly species: SpeciesDef;
      /** The wild species' id, kept by the bond if it is captured. */
      readonly id: string;
      /** Its danger rank: above the school year, the school forbids its capture (§3.2). */
      readonly rank: Rank;
      /** The HP it kept from an earlier fight (#115); full when left out. */
      readonly hp?: number;
      /** Its own tuning of both spells, if it has met the player before. */
      readonly rules?: StoryRules;
    }
  | { readonly kind: 'duel'; readonly team: readonly SpeciesDef[] }
  | {
      /** A year's climax: fought, no spell takes it, and it gives in before it falls. */
      readonly kind: 'boss';
      readonly species: SpeciesDef;
      readonly id: string;
      /** The share of its HP at which it gives in. */
      readonly yieldsAt: number;
      /** She asks, between the blows (docs/year-7.md). */
      readonly asks?: AskRules;
    }
  | {
      readonly kind: 'story';
      readonly species: SpeciesDef;
      readonly id: string;
      /** Its own tuning of both spells, harder than a capture's. */
      readonly rules: StoryRules;
      /** Hurt (#423): the share of its HP it starts with, and gets the rest back as it calms down. */
      readonly hurtTo?: number;
    };

/** Everything a fight needs. `random` returns [0, 1), injected so tests are exact. */
export interface BattleSetup {
  /** The player's team (GAME_DESIGN.md §5.4), the first one out first: the shiki. */
  readonly team: readonly SpeciesDef[];
  /** How loyal each of the team is, in its order (`Bond.loyalty`); one left out always obeys. */
  readonly loyalty?: readonly number[];
  readonly opponent: Opponent;
  readonly attacks: Readonly<Record<string, AttackDef>>;
  readonly chart: TypeChart;
  readonly rules: CombatRules;
  readonly capture: CaptureRules;
  /** Who watches over the place with the team, without a turn of its own (docs/year-6.md). */
  readonly watcher?: Watcher;
  /** The school year (1 to 7): it sets which ranks may be captured. */
  readonly year: number;
  readonly random: () => number;
}

/** A creature beside the team, that acts once in its own way: by itself if tamed, when told to if bound. */
export interface Watcher {
  readonly species: SpeciesDef;
  readonly method: CaptureMethod;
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

/** Why Itawari cannot be cast now: cast already, or nothing to heal. */
export type NoHeal = 'spent' | 'full';

export interface Fighter {
  readonly species: SpeciesDef;
  readonly maxHp: number;
  hp: number;
}

/** The player's creature out, or the one across: wild, or the one of a team now fighting. */
export type Side = 'player' | 'foe';

/**
 * `choose` an attack → `attack` (the player's gesture) → `defend` (the parry)
 * → back to `choose`, until one side is down: `lost`, or for the foe `won` in a duel
 * and `fled` against a wild creature, which is never beaten (GAME_DESIGN.md §6).
 * From `choose`, a capture spell skips the gesture: straight to `defend`,
 * or to `captured` if it worked. In a duel, a foe down with others behind it
 * leads to `next`: `nextFoe` sends the next one in, back to `choose`.
 * The player's side mirrors it (#159): from `choose`, `switchTo` costs the turn,
 * straight to `defend`; a creature down with others standing leads to `down`,
 * and `sendIn` brings the chosen one out, back to `choose`. `lost` is the whole team down.
 * A story encounter ends only on a spell: `soothed` or `repelled`, or `lost`.
 * A boss gives in once weak enough: `yielded`, or `lost`. One that asks stops the
 * fight to do so: `ask`, until `answer`.
 */
export type Phase =
  | 'choose'
  | 'attack'
  | 'defend'
  | 'ask'
  | 'next'
  | 'down'
  | 'won'
  | 'lost'
  | 'fled'
  | 'captured'
  | 'soothed'
  | 'repelled'
  | 'yielded';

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
  /** It met a guard (Kabai). */
  readonly guarded: boolean;
  /** The watcher took it in place of the creature out, unhurt, and struck back. */
  readonly answered?: Hit;
}

/**
 * The player's team against a wild creature or a team, turn by turn, one
 * creature out on each side. Pure: the scene times the gestures.
 */
export class Battle {
  /** The player's team, in its order: each keeps its HP through the fight. */
  readonly team: readonly Fighter[];
  private out = 0;
  private current: Phase = 'choose';
  private fighting: Fighter;
  /** The rest of a duel's team, in order: empty against a wild creature. */
  private readonly waiting: SpeciesDef[];
  private chosen: AttackDef | null = null;
  private incoming: AttackDef | null = null;
  private trusted = 0;
  private heals = 0;
  private shields = 0;
  /** The guard that stands before the player's creature, and the blows it still takes. */
  private standing: Guard | null = null;
  private slows = 0;
  /** What Yodomi slows gestures by, and for how many of the foe's blows more. */
  private still: { readonly by: number; readonly blows: number } | null = null;
  private captured: Bond | null = null;
  private watched = false;
  /** What she was answered so far, in order: the truth, or not. */
  private readonly answers: boolean[] = [];
  private told = false;
  /** How hard the blow that comes is, for one that asks. */
  private grief = 1;
  /** The foe that knows the player has looked at them. */
  private recognised = false;

  constructor(private readonly setup: BattleSetup) {
    if (!Number.isInteger(setup.year) || setup.year < 1 || setup.year > 7) {
      throw new RangeError(`No school year ${setup.year}`);
    }
    if (setup.team.length === 0) throw new Error('The player needs a team');
    this.team = setup.team.map((species) => fighter(species));
    const { opponent } = setup;
    const [first, ...rest] = opponent.kind === 'duel' ? opponent.team : [opponent.species];
    if (first === undefined) throw new Error('A duel needs a team');
    const hp =
      opponent.kind === 'wild'
        ? opponent.hp
        : opponent.kind === 'story' && opponent.hurtTo !== undefined
          ? Math.ceil(first.hp * opponent.hurtTo)
          : undefined;
    this.fighting = fighter(first, hp);
    this.waiting = rest;
  }

  get phase(): Phase {
    return this.current;
  }

  /** The player's creature out: the one that attacks, and takes the foe's hits. */
  get player(): Fighter {
    const out = this.team[this.out];
    if (out === undefined) throw new Error(`No team member #${this.out}`);
    return out;
  }

  /** Where the creature out stands in the team. */
  get active(): number {
    return this.out;
  }

  /** True if another of the team, still standing, may come out in place of the one out. */
  maySwitchTo(index: number): boolean {
    const mate = this.team[index];
    return mate !== undefined && index !== this.out && mate.hp > 0;
  }

  /**
   * The player calls the creature out back for another, still standing: it
   * costs the turn, so the foe strikes the newcomer (#159).
   */
  switchTo(index: number): Fighter {
    this.expect('choose');
    this.bringOut(index);
    this.strikeBack();
    return this.player;
  }

  /** The creature out is down and others stand: the chosen one comes out, and the player chooses. */
  sendIn(index: number): Fighter {
    this.expect('down');
    this.bringOut(index);
    this.current = 'choose';
    return this.player;
  }

  private bringOut(index: number): void {
    if (!this.maySwitchTo(index)) throw new Error(`Team member #${index} cannot come out`);
    this.out = index;
  }

  /** The creature across: the wild one, or the one of the team now fighting. */
  get foe(): Fighter {
    return this.fighting;
  }

  /** The place of the creature opposite in its team: 0 for the first, or the only one. */
  get foeIndex(): number {
    const { opponent } = this.setup;
    return opponent.kind === 'duel' ? opponent.team.length - 1 - this.waiting.length : 0;
  }

  /** True against a team: no capture, and the next foe steps in when one falls. */
  get isDuel(): boolean {
    return this.setup.opponent.kind === 'duel';
  }

  /** True in a story encounter: no capture, no flight, a spell ends it. */
  get isStory(): boolean {
    return this.setup.opponent.kind === 'story';
  }

  /** The share of its HP at which a boss gives in; null against anyone else. */
  get yieldsAt(): number | null {
    const { opponent } = this.setup;
    return opponent.kind === 'boss' ? opponent.yieldsAt : null;
  }

  private get gaveIn(): boolean {
    const share = this.yieldsAt;
    return share !== null && this.fighting.hp <= this.fighting.maxHp * share;
  }

  private get asks(): AskRules | null {
    const { opponent } = this.setup;
    return opponent.kind === 'boss' ? (opponent.asks ?? null) : null;
  }

  private get hidden(): number {
    return this.answers.filter((truth) => !truth).length;
  }

  /** The HP at which she stops the fight next, to ask or to say what was hidden; null if she will not. */
  private get stopsAt(): number | null {
    const { asks } = this;
    if (asks === null) return null;
    const next = asks.at[this.answers.length];
    const share = next ?? (this.hidden > 0 && !this.told ? asks.tellsAt : undefined);
    return share === undefined ? null : Math.ceil(this.fighting.maxHp * share);
  }

  /** The question asked, during `ask`: 0 for the first. */
  get question(): number {
    return this.answers.length;
  }

  /** True while the blow that comes is the one she strikes once she has said it all herself. */
  get tells(): boolean {
    return this.current === 'defend' && this.told && this.grief > 1;
  }

  /** How the foe knows the player, as its first blow comes (`recognise`), or null. */
  get knows(): CaptureMethod | null {
    if (this.current !== 'defend' || this.recognised) return null;
    return this.fighting.species.knows ?? null;
  }

  /** It looks at the player, once: tamed, it does not strike this time; bound, it does. */
  recognise(): void {
    const how = this.knows;
    if (how === null) throw new Error('It knows nobody');
    this.recognised = true;
    if (how !== 'tame') return;
    this.incoming = null;
    this.grief = 1;
    this.current = 'choose';
  }

  /**
   * The player's answer, then she strikes. The truth hurts: harder. Spared, she is
   * calm: softer, but she says it herself in the end (`tells`).
   */
  answer(truth: boolean): void {
    this.expect('ask');
    const { asks } = this;
    if (asks === null) throw new Error('Nobody asks');
    this.answers.push(truth);
    this.grief = truth ? asks.truth : asks.spared;
    this.strikeBack();
  }

  /** She stops the fight: to ask, or to say what was hidden from her and strike. */
  private stop(asks: AskRules): void {
    if (this.answers.length < asks.at.length) {
      this.current = 'ask';
      return;
    }
    this.told = true;
    this.grief = asks.told[this.hidden - 1] ?? asks.truth;
    this.strikeBack();
  }

  /** How many of the team are still to come, after the foe now fighting. */
  get foesLeft(): number {
    return this.waiting.length;
  }

  /** The foe is down and another waits: it steps in at full HP, and the player chooses. */
  nextFoe(): Fighter {
    this.expect('next');
    const next = this.waiting.shift();
    if (next === undefined) throw new Error('No foe left');
    this.fighting = fighter(next);
    this.current = 'choose';
    return this.fighting;
  }

  /** The player's attacks, in menu order. */
  get playerAttacks(): AttackDef[] {
    return this.player.species.attacks.map((id) => this.attackDef(id));
  }

  /** The attack the player picked, during `attack`. */
  get playerAttack(): AttackDef {
    if (this.chosen === null) throw new Error('No attack chosen');
    return this.chosen;
  }

  /** The attack the foe throws, during `defend`. */
  get foeAttack(): AttackDef {
    if (this.incoming === null) throw new Error('No foe attack coming');
    return this.incoming;
  }

  /**
   * Asked before `choose`: true if the creature out refuses to attack this
   * turn (GAME_DESIGN.md §6, #57). Only one bound by force does. The turn is
   * lost: the foe strikes, straight to `defend`.
   */
  disobeys(): boolean {
    this.expect('choose');
    const loyalty = this.setup.loyalty?.[this.out] ?? 1;
    // No draw for a loyal creature: nothing to decide.
    if (loyalty >= 1) return false;
    if (this.setup.random() >= (1 - loyalty) * this.setup.rules.disobey) return false;
    this.strikeBack();
    return true;
  }

  /** Picks the player's attack by menu index; its gesture comes next. */
  choose(index: number): AttackDef {
    this.expect('choose');
    const id = this.player.species.attacks[index];
    if (id === undefined) throw new Error(`No attack #${index}`);
    this.chosen = this.attackDef(id);
    this.current = 'attack';
    return this.chosen;
  }

  /**
   * The player's gesture is over: the attack lands, then the foe strikes back.
   * A foe down ends the fight, unless another of its team waits.
   */
  resolveAttack(gesture: GestureResult): Hit {
    this.expect('attack');
    const hit = this.strike(this.playerAttack, gesture === 'success');
    this.chosen = null;
    const { asks, stopsAt } = this;
    if (asks !== null && stopsAt !== null && this.fighting.hp <= stopsAt) this.stop(asks);
    else if (this.gaveIn) this.current = 'yielded';
    else if (this.fighting.hp > 0) this.strikeBack();
    else if (this.waiting.length > 0) this.current = 'next';
    else this.current = this.isDuel ? 'won' : 'fled';
    return hit;
  }

  /** The wild creature's trust so far, from 0 to the taming goal. */
  get trust(): number {
    return this.trusted;
  }

  /**
   * The taming goal: trust captures the creature once it gets there. In a
   * story encounter, it is the calm that sends the creature away.
   */
  get trustGoal(): number {
    return this.spellRules.tame.goal;
  }

  /** The spells' tuning: the opponent's own, or the capture's. */
  private get spellRules(): StoryRules {
    const { opponent, capture } = this.setup;
    return opponent.kind === 'duel' || opponent.kind === 'boss'
      ? capture
      : (opponent.rules ?? capture);
  }

  /** The captured creature, once `captured`. */
  get bond(): Bond | null {
    return this.captured;
  }

  /**
   * True if the player may cast a capture spell: against a wild creature whose
   * rank is up to the school year (GAME_DESIGN.md §3.2). Never in a duel.
   */
  get mayCapture(): boolean {
    const { opponent, year } = this.setup;
    return opponent.kind === 'wild' && mayCapture(opponent.rank, year);
  }

  /**
   * True if the player may cast a spell at all: a capture allowed, or a story
   * encounter, which is no capture and so no approach under the rank rule.
   */
  get mayCast(): boolean {
    return this.isStory || this.mayCapture;
  }

  /**
   * The share of its HP under which the wild creature can be bound, its gesture
   * landed (#588): the mark on its bar. Null where nothing may be captured.
   */
  get bindAt(): number | null {
    return this.mayCapture ? this.spellRules.bind.gestureHpShare : null;
  }

  /** The school year the fight was set in: the one `mayCapture` checks. */
  get year(): number {
    return this.setup.year;
  }

  /** The wild creature's danger rank, or null in a duel. */
  get foeRank(): Rank | null {
    const { opponent } = this.setup;
    return opponent.kind === 'wild' ? opponent.rank : null;
  }

  /**
   * The player spends the turn on a capture spell (GAME_DESIGN.md §6), once its
   * gesture is played: a landed one strengthens it (#58). Taming adds trust,
   * more on a healthy creature, and captures at the goal. Binding captures at
   * once, but only a weakened creature. Otherwise the wild one strikes back.
   * A duel's team is never captured, nor a creature ranked above the school
   * year: the scene checks `mayCast` first. In a story encounter, the same
   * spells soothe or repel the creature, with its own tuning: nothing is captured.
   */
  cast(method: CaptureMethod, gesture: GestureResult): Cast {
    this.expect('choose');
    const { capture, opponent, year } = this.setup;
    if (opponent.kind === 'duel' || opponent.kind === 'boss') {
      throw new Error(`No capture in a ${opponent.kind} fight`);
    }
    if (opponent.kind === 'wild' && !this.mayCapture) {
      throw new Error(`No capture of rank ${opponent.rank} in year ${year}`);
    }
    const rules = this.spellRules;
    const { hp, maxHp } = this.fighting;
    let held: boolean;
    if (method === 'tame') {
      held = true;
      this.trusted = Math.min(this.trustGoal, this.trusted + tameGain(hp, maxHp, rules, gesture));
      // A hurt one mends as it calms down (#423): whole once it trusts.
      if (opponent.kind === 'story' && opponent.hurtTo !== undefined) {
        const share = this.trusted / this.trustGoal;
        this.fighting.hp = Math.round(maxHp * (opponent.hurtTo + (1 - opponent.hurtTo) * share));
      }
    } else {
      held = bindHolds(hp, maxHp, rules, gesture);
    }
    const done = method === 'tame' ? this.trusted >= this.trustGoal : held;
    if (done && opponent.kind === 'story') {
      this.current = method === 'tame' ? 'soothed' : 'repelled';
    } else if (done) {
      this.captured = bondOf(opponent.id, method, capture);
      this.current = 'captured';
    } else {
      this.strikeBack();
    }
    return { method, held, trust: this.trusted };
  }

  /** Why the creature out cannot be healed now, or null if it can. The turn is not lost. */
  get noHeal(): NoHeal | null {
    if (this.heals >= this.setup.rules.heal.casts) return 'spent';
    return this.player.hp >= this.player.maxHp ? 'full' : null;
  }

  /**
   * The player spends the turn on Itawari, in any fight, a duel included: the
   * creature out gets HP back, more on a landed gesture, then the foe strikes.
   * Returns the HP given back.
   */
  heal(gesture: GestureResult): number {
    this.expect('choose');
    const refused = this.noHeal;
    if (refused !== null) throw new Error(`No healing: ${refused}`);
    const { share, gestureFactor } = this.setup.rules.heal;
    const { hp, maxHp } = this.player;
    const given = Math.round(maxHp * share * (gesture === 'success' ? gestureFactor : 1));
    this.player.hp = Math.min(maxHp, hp + given);
    this.heals += 1;
    this.strikeBack();
    return this.player.hp - hp;
  }

  /** True while a guard stands before the creature out. */
  get guarded(): boolean {
    return this.standing !== null;
  }

  /** Kabai is cast once a fight. */
  get mayShield(): boolean {
    return this.shields < this.setup.rules.shield.casts;
  }

  /**
   * The player spends the turn on Kabai, in any fight, a duel included: a
   * guard stands before whoever is out, better on a landed gesture, then the foe strikes it.
   */
  shield(gesture: GestureResult): void {
    this.expect('choose');
    if (!this.mayShield) throw new Error('No guard left');
    const { landed, missed } = this.setup.rules.shield;
    this.standing = gesture === 'success' ? landed : missed;
    this.shields += 1;
    this.strikeBack();
  }

  /** How many times slower gestures run now: 1 when nothing slows them. */
  get slowness(): number {
    return this.still?.by ?? 1;
  }

  /** Yodomi is cast once a fight. */
  get maySlow(): boolean {
    return this.slows < this.setup.rules.slow.casts;
  }

  /**
   * The player spends the turn on Yodomi, in any fight, a duel included: gestures run
   * slower from the foe's answer on, then for some whole turns.
   */
  slow(gesture: GestureResult): void {
    this.expect('choose');
    if (!this.maySlow) throw new Error('Yodomi is spent');
    const { landed, missed, turns } = this.setup.rules.slow;
    this.still = { by: gesture === 'success' ? landed : missed, blows: turns + 1 };
    this.slows += 1;
    this.strikeBack();
  }

  /** What the guard lets through of a blow it takes: it wears out. */
  private wearGuard(): number {
    if (this.standing === null) return 1;
    const { through, blows } = this.standing;
    this.standing = blows > 1 ? { through, blows: blows - 1 } : null;
    return through;
  }

  /** The foe picks its attack; the player's parry comes next. */
  private strikeBack(): void {
    const { species } = this.fighting;
    const id = species.attacks[Math.floor(this.setup.random() * species.attacks.length)];
    if (id === undefined) throw new Error(`${species.name} has no attack`);
    this.incoming = this.attackDef(id);
    this.current = 'defend';
  }

  /**
   * The player's parry is over: the foe's attack lands. The creature out
   * down, another must come out: the fight is lost only with the whole team down.
   */
  resolveDefense(parry: GestureResult): Hit {
    this.expect('defend');
    const { player } = this;
    const { foeAttack } = this;
    const harder = { ...foeAttack, power: foeAttack.power * this.grief };
    const hit = { ...this.blow('foe', harder, false, parry === 'success'), attack: foeAttack };
    this.incoming = null;
    this.grief = 1;
    if (this.still !== null) {
      const { by, blows } = this.still;
      this.still = blows > 1 ? { by, blows: blows - 1 } : null;
    }
    const { watcher, rules } = this.setup;
    const last = player.hp - hit.damage <= player.maxHp * rules.watcher.lastShare;
    if (watcher?.method === 'tame' && !this.watched && last) {
      const answered = this.watcherStrikes(watcher, 1);
      this.current = this.gaveIn ? 'yielded' : 'choose';
      return { ...hit, damage: 0, answered };
    }
    player.hp = Math.max(0, player.hp - hit.damage);
    if (player.hp > 0) this.current = 'choose';
    else this.current = this.team.some((mate) => mate.hp > 0) ? 'down' : 'lost';
    return hit;
  }

  /** Who watches over the place, or null. */
  get watcher(): Watcher | null {
    return this.setup.watcher ?? null;
  }

  /** It has acted: once a fight. */
  get watcherSpent(): boolean {
    return this.watched;
  }

  /** The one bound to the place strikes, told to: it costs no turn, and may end the fight. */
  order(): Hit {
    this.expect('choose');
    const { watcher, rules } = this.setup;
    if (watcher?.method !== 'bind' || this.watched) throw new Error('Nobody to give an order to');
    const hit = this.watcherStrikes(watcher, rules.watcher.orderFactor);
    if (this.gaveIn) this.current = 'yielded';
    return hit;
  }

  /** The attack of the watcher that does the most against the foe. */
  private watcherStrikes({ species }: Watcher, factor: number): Hit {
    const { chart, rules } = this.setup;
    const type = this.fighting.species.type;
    const worth = (def: AttackDef): number =>
      def.power * effectiveness(def.type, type, chart, rules);
    const [first, ...rest] = species.attacks.map((id) => this.attackDef(id));
    if (first === undefined) throw new Error(`${species.name} has no attack`);
    const best = rest.reduce((a, b) => (worth(b) > worth(a) ? b : a), first);
    this.watched = true;
    return {
      ...this.strike({ ...best, power: best.power * factor }, false, species),
      attack: best,
    };
  }

  /** The player's side hurts the foe. */
  private strike(attack: AttackDef, amplified: boolean, by = this.player.species): Hit {
    const hit = this.blow('player', attack, amplified, false, by);
    // A story creature or a boss is weakened, never beaten down.
    // One that asks is not beaten past her question.
    const floor = this.stopsAt ?? (this.isStory || this.yieldsAt !== null ? 1 : 0);
    this.fighting.hp = Math.max(floor, this.fighting.hp - hit.damage);
    return hit;
  }

  /** What an attack does, before anyone is hurt. */
  private blow(
    attacker: Side,
    attack: AttackDef,
    amplified: boolean,
    parried: boolean,
    from = attacker === 'player' ? this.player.species : this.fighting.species,
  ): Hit {
    const to = attacker === 'player' ? this.fighting : this.player;
    const { chart, rules, random } = this.setup;
    const factor = effectiveness(attack.type, to.species.type, chart, rules);
    const guarded = attacker === 'foe' && this.guarded;
    const dealt = damage(
      {
        power: attack.power,
        attack: from.attack,
        defense: to.species.defense,
        effectiveness: factor,
        amplified,
        parried,
        through: guarded ? this.wearGuard() : 1,
        roll: random(),
      },
      rules,
    );
    return {
      attacker,
      target: attacker === 'player' ? 'foe' : 'player',
      attack,
      damage: dealt,
      effectiveness: factor,
      matchup: matchupOf(attack.type, to.species.type, chart),
      amplified,
      parried,
      guarded,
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

function fighter(species: SpeciesDef, hp = species.hp): Fighter {
  if (!(hp >= 1 && hp <= species.hp)) {
    throw new Error(`${species.name} cannot start at ${hp} HP, out of 1–${species.hp}`);
  }
  return { species, maxHp: species.hp, hp };
}
