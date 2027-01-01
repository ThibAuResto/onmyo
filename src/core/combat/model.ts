/**
 * The combat domain: what the data in `data/combat/` describes.
 * Ids (types, attacks, species) are plain strings here; the data narrows them.
 */

/** Press once while a cursor sweeps a bar: success if close enough to the target. */
export interface TapGesture {
  readonly kind: 'tap';
  /** How long the cursor takes to sweep the bar. No press by then is a miss. */
  readonly durationMs: number;
  /** When the cursor is on the target. */
  readonly targetMs: number;
  /** How far from the target a press still counts, either way. */
  readonly toleranceMs: number;
  /** Presses before this, in ms, do not count: neither a hit nor a miss. None: they all do. */
  readonly fromMs?: number;
}

/** Hold, then let go: success if the hold lasted between `minMs` and `maxMs`. */
export interface HoldGesture {
  readonly kind: 'hold';
  readonly minMs: number;
  readonly maxMs: number;
  /** No hold started by then is a miss. */
  readonly timeoutMs: number;
  /** Length of the bar drawn under the hold; set when the gesture is rolled. */
  readonly barMs?: number;
}

export type GestureDef = TapGesture | HoldGesture;

/** How much a gesture changes each time it is played (#116): shares, either way. */
export interface GestureVariance {
  /** Where the zone sits: moves up to this share of the bar, earlier or later. */
  readonly position: number;
  /** How fast the bar runs: up to this share faster or slower. */
  readonly speed: number;
}

export interface AttackDef {
  /** Text key of its name. */
  readonly name: string;
  readonly type: string;
  readonly power: number;
  readonly gesture: GestureDef;
  /** None: the gesture plays the same each time. */
  readonly variance?: GestureVariance;
}

export interface SpeciesDef {
  /** Invented, the same in every language: not a text key. */
  readonly name: string;
  readonly type: string;
  /** Texture key of its character sheet. */
  readonly sheet: string;
  readonly hp: number;
  readonly attack: number;
  readonly defense: number;
  /** Attack ids, in menu order. */
  readonly attacks: readonly string[];
  /** How fast its gestures run, the parry against it included: 1 (the default) is normal. */
  readonly tempo?: number;
  /** Gone over to darkness: drawn darker than its kind. */
  readonly dark?: true;
  /** Someone else bound it: it fights with an ofuda on. */
  readonly bound?: true;
  /**
   * How the player took it, once, before it was someone else's: as its first
   * blow comes, it knows them, and holds it back if it was tamed.
   */
  readonly knows?: CaptureMethod;
}

/** Danger rank (GAME_DESIGN.md §3.2): in year N, the player may approach rank N or less. */
export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/**
 * Where a species comes from (GLOSSARY.md). A house species gives its young as
 * shiki and is never wild, so it has no rank; a wild one always has a rank.
 */
export type Origin = { readonly kind: 'house' } | { readonly kind: 'wild'; readonly rank: Rank };

/** Each type, and the types it is strong against. Any pair not listed is neutral. */
export type TypeChart = Readonly<Record<string, readonly string[]>>;

/** Tuning shared by every fight. */
export interface CombatRules {
  /** Damage factor of an amplified attack. */
  readonly amplify: number;
  /** Damage factor of a parried attack. */
  readonly parry: number;
  /** Damage factor on a strong / weak type match. */
  readonly strong: number;
  readonly weak: number;
  /** Random spread: damage loses up to this share. */
  readonly spread: number;
  /** The timing the defender must hit to parry. */
  readonly parryGesture: TapGesture;
  /** A hold's bar runs this many times its longest hold. */
  readonly holdBarSpan: number;
  /** Chance that a creature with no loyalty at all refuses an attack; a loyalty of 1 always obeys (#57). */
  readonly disobey: number;
  /** Itawari: the share of its HP the creature out gets back, more on a landed gesture, so many times a fight. */
  readonly heal: { readonly share: number; readonly gestureFactor: number; readonly casts: number };
  /**
   * Kabai: what is left of the foe's next blow, far less on a landed gesture,
   * which holds for one blow more; so many times a fight.
   */
  readonly shield: {
    readonly missed: Guard;
    readonly landed: Guard;
    readonly casts: number;
  };
  /**
   * Yodomi: every gesture runs that many times slower, its zone as much wider, over the
   * strike back then so many whole turns; slower on a landed gesture. So many times a fight.
   */
  readonly slow: {
    readonly missed: number;
    readonly landed: number;
    readonly turns: number;
    readonly casts: number;
  };
  /**
   * Whoever watches over a post beside the team (docs/year-6.md): tamed, it steps in once, before
   * the blow that would leave the creature out no more than that share of its HP; bound, it
   * strikes once when told to, that much harder.
   */
  readonly watcher: { readonly lastShare: number; readonly orderFactor: number };
}

/** A guard: the share of a blow that goes through, and how many blows it takes. */
export interface Guard {
  readonly through: number;
  readonly blows: number;
}

/**
 * One that asks questions as she fights (docs/year-7.md): at which shares of her HP, in order,
 * then where she says herself what was hidden from her, if anything was. Under the last of them
 * she gives in. `truth`, `spared`: how hard she strikes next, once answered so. `told`: the same of the blow
 * that comes with what she says herself, by how much was hidden.
 */
export interface AskRules {
  readonly at: readonly number[];
  readonly tellsAt: number;
  readonly truth: number;
  readonly spared: number;
  readonly told: readonly number[];
}

/** The two ways to capture (GAME_DESIGN.md §6): light and darkness. */
export type CaptureMethod = 'tame' | 'bind';

/** What helps one's own: the care of year 2, the guard of year 4, the still water of year 6 (docs/spells.md). */
export type CareSpell = 'heal' | 'shield' | 'slow';

/** What the battle menu casts: both captures, and what helps one's own. */
export type BattleSpell = CaptureMethod | CareSpell;

/** Every spell learned in class: those of the menu, and the one cast on the map. */
export type SpellId = BattleSpell | 'reveal' | 'light' | 'untie';

/** What a capture leaves behind, by method. */
interface CaptureOutcome {
  /** Added to the hidden morale gauge: above 0 towards light, below towards darkness. */
  readonly morale: number;
  /** 1 obeys always; lower may refuse an attack (#57). */
  readonly loyalty: number;
  /** May turn to the Darkness type (later). */
  readonly mayTurnDark: boolean;
}

/** Tuning of both capture methods. */
export interface CaptureRules {
  /** Taming: earn trust turn after turn, up to `goal`. */
  readonly tame: {
    readonly goal: number;
    /** Trust per cast. */
    readonly gain: number;
    /** Trust per cast while the creature keeps more than `healthyShare` of its HP. */
    readonly healthyGain: number;
    readonly healthyShare: number;
    /** A landed gesture multiplies the trust a cast earns (#58). */
    readonly gestureFactor: number;
  };
  /**
   * Binding: holds at once, but only on a creature down to `maxHpShare` of its
   * HP, or to `gestureHpShare` when the gesture landed (#58).
   */
  readonly bind: { readonly maxHpShare: number; readonly gestureHpShare: number };
  readonly outcome: Readonly<Record<CaptureMethod, CaptureOutcome>>;
}

/**
 * Tuning of a story encounter (docs/story.md): the same two spells, with no
 * capture. Taming fills a calm gauge up to `tame.goal`, and the creature leaves;
 * binding holds only under `bind`'s HP share, and pushes it back.
 */
export type StoryRules = Pick<CaptureRules, 'tame' | 'bind'>;

/** How a story encounter ended: soothed by taming, or repelled by binding. */
export type StoryEnding = 'soothed' | 'repelled';

/** A captured creature and how it was won. */
export interface Bond extends CaptureOutcome {
  readonly species: string;
  readonly method: CaptureMethod;
  /** Bound, it went over to darkness (docs/year-6.md, #57): its type, its colours, and it never refuses again. */
  readonly dark?: true;
}
