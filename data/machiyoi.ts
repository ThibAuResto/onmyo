import type { AskRules, SpeciesDef, StoryEnding } from '../src/core/combat/model';
import type { AttackId } from './combat/creatures';

/**
 * The one behind the door (docs/year-7.md, step 11): never caught, and fought until she
 * gives in like a climax, but she asks questions between the blows. Her picture and her
 * attacks are borrowed until she is drawn (#558).
 */
export const MACHIYOI = {
  name: 'Machiyoi',
  type: 'light',
  sheet: 'oboroga',
  hp: 115,
  attack: 18,
  defense: 11,
  attacks: ['veiledMoon', 'openingHalo', 'poolLight'],
} as const satisfies SpeciesDef & { readonly attacks: readonly AttackId[] };

/** Her share of strength against fewer than four: whoever caught little plays to the end too. */
const EASED = [0.46, 0.62, 0.8] as const;

/** As she fights a team of that many. */
export function machiyoiFor(team: number): SpeciesDef {
  const share = EASED[team - 1] ?? 1;
  const { hp, attack } = MACHIYOI;
  return { ...MACHIYOI, hp: Math.round(hp * share), attack: Math.round(attack * share) };
}

/** One question: what she says, the two answers, and what each does to her. */
export interface Question {
  readonly asks: string;
  /** The truth, or what comes closest; by what the player did, for the guardian. */
  readonly truth: string | Readonly<Record<StoryEnding | 'unknown', string>>;
  readonly spare: string;
  readonly toldTrue: string;
  readonly spared: string;
}

export const QUESTIONS: readonly Question[] = [
  {
    asks: 'machiyoi.laugh.asks',
    truth: 'machiyoi.laugh.truth',
    spare: 'machiyoi.laugh.spare',
    toldTrue: 'machiyoi.laugh.toldTrue',
    spared: 'machiyoi.laugh.spared',
  },
  {
    asks: 'machiyoi.little.asks',
    // The player's own guardian, untied or tied tighter in year 6.
    truth: {
      soothed: 'machiyoi.little.untied',
      repelled: 'machiyoi.little.tied',
      unknown: 'machiyoi.little.unknown',
    },
    spare: 'machiyoi.little.spare',
    toldTrue: 'machiyoi.little.toldTrue',
    spared: 'machiyoi.little.spared',
  },
  {
    asks: 'machiyoi.tomorrow.asks',
    truth: 'machiyoi.tomorrow.truth',
    spare: 'machiyoi.tomorrow.spare',
    toldTrue: 'machiyoi.tomorrow.toldTrue',
    spared: 'machiyoi.tomorrow.spared',
  },
];

/** What she says at last, once anything was hidden from her. */
export const TELLS = 'machiyoi.tells';

/** The true answer to a question, for whoever ended year 6 that way. */
export function truthOf({ truth }: Question, guardian: StoryEnding | null): string {
  return typeof truth === 'string' ? truth : truth[guardian ?? 'unknown'];
}

/** Three questions while she plays; spared, she says it herself just before she gives in. */
export const ASKING: AskRules = {
  at: [0.8, 0.6, 0.42],
  tellsAt: 0.32,
  truth: 1.2,
  spared: 0.7,
  told: [1.7, 2.2, 2.7],
};
